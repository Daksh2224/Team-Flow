import { Router } from "express";
import { db } from "../db/database.js";
import { authenticateJWT, requirePermission } from "../middleware/authMiddleware.js";
import {
  createNotification,
  logActivity,
  notifyAdminsAndManagers,
} from "../services/workspaceHelpers.js";

const router = Router();
router.use(authenticateJWT);

const TASK_QUERY = `
  SELECT
    t.id,
    t.title,
    t.project_id AS projectId,
    p.name AS project,
    t.assignee_id AS assigneeId,
    t.status,
    t.progress,
    t.priority,
    t.due_date AS dueDate,
    t.tag,
    t.last_updated_at AS lastUpdatedAt,
    updater.name AS lastUpdatedBy,
    updater.access_role AS lastUpdatedRole,
    checker.name AS checkedBy,
    checker.access_role AS checkedByRole
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  LEFT JOIN users updater ON updater.id = t.last_updated_by
  LEFT JOIN users checker ON checker.id = t.checked_by
`;

function getAllTasks() {
  return db
    .prepare(`${TASK_QUERY} ORDER BY t.created_at DESC`)
    .all();
}

function getTaskById(id) {
  return db.prepare(`${TASK_QUERY} WHERE t.id = ?`).get(id);
}

/**
 * GET /api/tasks
 * Returns all normalized tasks with joined project & updater/checker names.
 */
router.get("/", (_req, res) => {
  return res.json({ tasks: getAllTasks() });
});

/**
 * POST /api/tasks
 * Creates and assigns a task (Admin / Manager only).
 */
router.post("/", requirePermission("create_task"), (req, res) => {
  const {
    title = "",
    projectId,
    assigneeId,
    priority = "Medium",
    dueDate = "2026-12-26",
    tag = "General",
    status = "To Do",
  } = req.body || {};

  const cleanTitle = String(title).trim();
  if (!cleanTitle) {
    return res.status(400).json({ error: "Task title is required." });
  }

  const project = db
    .prepare("SELECT id, name FROM projects WHERE id = ? OR name = ?")
    .get(projectId || "", projectId || "");

  if (!project) {
    return res.status(400).json({ error: "Valid project is required." });
  }

  const resolvedAssigneeId = assigneeId ? Number(assigneeId) : null;
  if (resolvedAssigneeId) {
    const userExists = db
      .prepare("SELECT id FROM users WHERE id = ?")
      .get(resolvedAssigneeId);
    if (!userExists) {
      return res.status(400).json({ error: "Assigned member does not exist." });
    }
    db.prepare(
      "INSERT OR IGNORE INTO project_members (project_id, user_id) VALUES (?, ?)"
    ).run(project.id, resolvedAssigneeId);
  }

  const validStatus = ["To Do", "In Progress", "Review", "Done"].includes(status)
    ? status
    : "To Do";
  const initialProgress =
    validStatus === "Done"
      ? 100
      : validStatus === "Review"
        ? 90
        : validStatus === "In Progress"
          ? 40
          : 0;
  const taskId = `TSK-${Math.floor(210 + Math.random() * 780)}`;

  db.prepare(`
    INSERT INTO tasks (id, title, project_id, assignee_id, status, progress, priority, due_date, tag, last_updated_by, last_updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(
    taskId,
    cleanTitle,
    project.id,
    resolvedAssigneeId,
    validStatus,
    initialProgress,
    ["High", "Medium", "Low"].includes(priority) ? priority : "Medium",
    String(dueDate || "2026-12-26"),
    String(tag || "General").trim(),
    req.user.id
  );

  const assignee = resolvedAssigneeId
    ? db.prepare("SELECT name FROM users WHERE id = ?").get(resolvedAssigneeId)
    : null;

  logActivity(
    req.user.id,
    `assigned to ${assignee?.name || "team"}:`,
    "task",
    taskId,
    cleanTitle
  );

  if (resolvedAssigneeId) {
    createNotification(
      resolvedAssigneeId,
      req.user.id,
      "New task assigned",
      `${req.user.name} assigned "${cleanTitle}" (${project.name}) to you.`,
      "assignment"
    );
  }

  return res.status(201).json({ task: getTaskById(taskId) });
});

/**
 * PATCH /api/tasks/:id/progress
 * Allows Admin/Manager (any task) OR assigned Member (own task) to update progress & work status.
 * Members cannot mark a task 'Done' directly; moving to 100% moves it to 'Review' for authority approval.
 */
router.patch("/:id/progress", (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "Task not found." });
  }

  const canEditAny = req.user.permissions.includes("edit_task");
  const canUpdateOwn =
    req.user.permissions.includes("update_own_task") &&
    existing.assignee_id === req.user.id;

  if (!canEditAny && !canUpdateOwn) {
    return res.status(403).json({
      error: "You can only update progress on tasks assigned to you.",
    });
  }

  const canTick = req.user.permissions.includes("tick_checkbox");
  const { status, progress } = req.body || {};

  let nextStatus = status ?? existing.status;
  let nextProgress =
    progress !== undefined ? Math.max(0, Math.min(100, Number(progress))) : existing.progress;

  if (!["To Do", "In Progress", "Review", "Done"].includes(nextStatus)) {
    return res.status(400).json({ error: "Invalid task status." });
  }

  if (!canTick && nextStatus === "Done") {
    nextStatus = "Review";
  }

  if (status !== undefined && progress === undefined) {
    if (nextStatus === "To Do") nextProgress = 0;
    else if (nextStatus === "In Progress") {
      nextProgress = Math.max(25, Math.min(existing.progress || 50, 75));
    } else if (nextStatus === "Review") {
      nextProgress = Math.max(85, existing.progress || 90);
    } else if (nextStatus === "Done") {
      nextProgress = 100;
    }
  } else if (progress !== undefined && status === undefined) {
    if (nextProgress === 0) nextStatus = "To Do";
    else if (nextProgress < 80) nextStatus = "In Progress";
    else if (nextProgress < 100 || !canTick) nextStatus = "Review";
    else nextStatus = "Done";
  }

  const isDone = nextStatus === "Done" && canTick;
  const nextCheckedBy = isDone
    ? req.user.id
    : existing.status === "Done"
      ? null
      : existing.checked_by;

  db.prepare(`
    UPDATE tasks
    SET status = ?, progress = ?, last_updated_by = ?, last_updated_at = datetime('now'), checked_by = ?
    WHERE id = ?
  `).run(nextStatus, nextProgress, req.user.id, nextCheckedBy, id);

  logActivity(
    req.user.id,
    `updated progress (${nextProgress}% • ${nextStatus}) on`,
    "task",
    id,
    existing.title
  );

  if (nextStatus === "Review" && existing.status !== "Review") {
    notifyAdminsAndManagers(
      req.user.id,
      "Task ready for completion check",
      `${req.user.name} moved "${existing.title}" to Review (${nextProgress}%).`,
      "review"
    );
  }

  return res.json({ task: getTaskById(id) });
});

/**
 * PATCH /api/tasks/:id/tick
 * Authority-gated completion checkbox toggle (Admin / Manager only).
 */
router.patch("/:id/tick", requirePermission("tick_checkbox"), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "Task not found." });
  }

  const markingDone = existing.status !== "Done";
  const nextStatus = markingDone ? "Done" : "Review";
  const nextProgress = markingDone ? 100 : 90;
  const nextCheckedBy = markingDone ? req.user.id : null;

  db.prepare(`
    UPDATE tasks
    SET status = ?, progress = ?, last_updated_by = ?, last_updated_at = datetime('now'), checked_by = ?
    WHERE id = ?
  `).run(nextStatus, nextProgress, req.user.id, nextCheckedBy, id);

  logActivity(
    req.user.id,
    markingDone ? "ticked completion checkbox for" : "reopened task",
    "task",
    id,
    existing.title
  );

  if (existing.assignee_id) {
    createNotification(
      existing.assignee_id,
      req.user.id,
      markingDone ? "Task approved & ticked" : "Task reopened",
      `${req.user.name} ${markingDone ? "ticked completion on" : "reopened"} "${existing.title}".`,
      markingDone ? "success" : "info"
    );
  }

  return res.json({ task: getTaskById(id) });
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task (Admin / Manager only).
 */
router.delete("/:id", requirePermission("delete_task"), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT id, title FROM tasks WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "Task not found." });
  }

  db.prepare("DELETE FROM tasks WHERE id = ?").run(id);
  logActivity(req.user.id, "deleted task", "task", id, existing.title);

  return res.json({ ok: true, id });
});

export default router;
