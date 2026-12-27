import { Router } from "express";
import { db } from "../db/database.js";
import { authenticateJWT, requirePermission } from "../middleware/authMiddleware.js";
import { logActivity } from "../services/workspaceHelpers.js";

const router = Router();
router.use(authenticateJWT);

function formatProjects() {
  const rows = db
    .prepare(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.status,
        p.priority,
        p.due_date AS dueDate,
        p.category,
        COUNT(t.id) AS tasksTotal,
        COALESCE(SUM(CASE WHEN t.status = 'Done' THEN 1 ELSE 0 END), 0) AS tasksDone,
        COALESCE(ROUND(AVG(t.progress)), 0) AS computedProgress
      FROM projects p
      LEFT JOIN tasks t ON t.project_id = p.id
      GROUP BY p.id
      ORDER BY p.created_at DESC
    `)
    .all();

  const memberLinks = db
    .prepare("SELECT project_id, user_id FROM project_members")
    .all();

  const membersByProject = new Map();
  for (const link of memberLinks) {
    if (!membersByProject.has(link.project_id)) {
      membersByProject.set(link.project_id, []);
    }
    membersByProject.get(link.project_id).push(link.user_id);
  }

  return rows.map((p) => {
    const progress =
      p.tasksTotal > 0 ? p.computedProgress : p.status === "Completed" ? 100 : 0;
    const derivedStatus =
      p.tasksTotal > 0 && p.tasksDone === p.tasksTotal
        ? "Completed"
        : p.tasksTotal > 0 && p.tasksDone > 0 && p.status === "Planning"
          ? "In Progress"
          : p.status;

    return {
      ...p,
      status: derivedStatus,
      progress,
      members: membersByProject.get(p.id) || [],
    };
  });
}

/**
 * GET /api/projects
 * Returns all projects with live progress & task totals calculated from SQLite tasks.
 */
router.get("/", (_req, res) => {
  return res.json({ projects: formatProjects() });
});

/**
 * POST /api/projects
 * Creates a new project (Admin / Manager only).
 */
router.post("/", requirePermission("create_project"), (req, res) => {
  const {
    name = "",
    description = "",
    category = "Frontend",
    priority = "Medium",
    dueDate = "2027-01-15",
    memberIds = [],
  } = req.body || {};

  const cleanName = String(name).trim();
  if (!cleanName) {
    return res.status(400).json({ error: "Project name is required." });
  }

  const validPriority = ["High", "Medium", "Low"].includes(priority)
    ? priority
    : "Medium";

  const projectId = `TF-${Math.floor(106 + Math.random() * 890)}`;

  db.prepare(`
    INSERT INTO projects (id, name, description, status, priority, due_date, category, created_by)
    VALUES (?, ?, ?, 'Planning', ?, ?, ?, ?)
  `).run(
    projectId,
    cleanName,
    String(description).trim() || "New TeamFlow workspace initiative.",
    validPriority,
    String(dueDate || "2027-01-15"),
    String(category || "Product"),
    req.user.id
  );

  const uniqueMembers = Array.from(
    new Set([req.user.id, ...(Array.isArray(memberIds) ? memberIds.map(Number) : [])])
  ).filter((id) => Number.isInteger(id) && id > 0);

  const linkStmt = db.prepare(
    "INSERT OR IGNORE INTO project_members (project_id, user_id) VALUES (?, ?)"
  );
  for (const uid of uniqueMembers) {
    linkStmt.run(projectId, uid);
  }

  logActivity(req.user.id, "launched project", "project", projectId, cleanName);

  const created = formatProjects().find((p) => p.id === projectId);
  return res.status(201).json({ project: created });
});

/**
 * PATCH /api/projects/:id
 * Updates project status or details (Admin / Manager only).
 */
router.patch("/:id", requirePermission("create_project"), (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM projects WHERE id = ?").get(id);
  if (!existing) {
    return res.status(404).json({ error: "Project not found." });
  }

  const { name, description, status, priority, dueDate, category } = req.body || {};
  db.prepare(`
    UPDATE projects
    SET name = ?, description = ?, status = ?, priority = ?, due_date = ?, category = ?
    WHERE id = ?
  `).run(
    name?.trim() || existing.name,
    description !== undefined ? String(description).trim() : existing.description,
    ["Planning", "In Progress", "Completed"].includes(status) ? status : existing.status,
    ["High", "Medium", "Low"].includes(priority) ? priority : existing.priority,
    dueDate || existing.due_date,
    category || existing.category,
    id
  );

  const updated = formatProjects().find((p) => p.id === id);
  return res.json({ project: updated });
});

export default router;
