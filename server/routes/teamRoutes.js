import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/database.js";
import { ROLES } from "../config/permissions.js";
import { authenticateJWT, requirePermission } from "../middleware/authMiddleware.js";
import {
  createNotification,
  getInitials,
  logActivity,
} from "../services/workspaceHelpers.js";

const router = Router();
router.use(authenticateJWT);

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-fuchsia-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-cyan-500 to-sky-600",
];

function formatTeamMembers() {
  const rows = db
    .prepare(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.job_title AS role,
        u.access_role AS accessRole,
        u.department,
        u.status,
        u.avatar_color AS avatarColor,
        u.initials,
        u.location,
        COALESCE(SUM(CASE WHEN t.status = 'Done' THEN 1 ELSE 0 END), 0) AS tasksCompleted,
        COALESCE(SUM(CASE WHEN t.status != 'Done' THEN 1 ELSE 0 END), 0) AS activeTasks
      FROM users u
      LEFT JOIN tasks t ON t.assignee_id = u.id
      GROUP BY u.id
      ORDER BY u.id ASC
    `)
    .all();

  return rows.map((m) => ({
    ...m,
    workload: Math.min(100, Math.max(25, m.activeTasks * 20 + 25)),
  }));
}

/**
 * GET /api/team
 * Returns normalized team members with live task counts (never exposes password_hash).
 */
router.get("/", (_req, res) => {
  return res.json({ members: formatTeamMembers() });
});

/**
 * POST /api/team
 * Admin/Manager provisions a new team member and hashes the Admin-given password with bcrypt.
 */
router.post("/", requirePermission("invite_member"), (req, res) => {
  const {
    name = "",
    email = "",
    password = "",
    role = "Software Engineer",
    department = "Engineering",
    accessRole = "Member",
    location = "Remote",
  } = req.body || {};

  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();

  if (!cleanName || !cleanEmail || String(password).length < 6) {
    return res.status(400).json({
      error: "Name, work email, and an Admin-assigned password (6+ chars) are required.",
    });
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: "A user with this email already exists." });
  }

  const canManageRoles = req.user.permissions.includes("manage_roles");
  const resolvedRole =
    canManageRoles && ROLES.includes(accessRole)
      ? accessRole
      : ["Member", "Viewer"].includes(accessRole)
        ? accessRole
        : "Member";

  const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  const avatarColor = AVATAR_COLORS[count % AVATAR_COLORS.length];
  const passwordHash = bcrypt.hashSync(String(password), 10);

  const result = db
    .prepare(`
      INSERT INTO users (name, email, password_hash, job_title, access_role, department, status, avatar_color, initials, location)
      VALUES (?, ?, ?, ?, ?, ?, 'online', ?, ?, ?)
    `)
    .run(
      cleanName,
      cleanEmail,
      passwordHash,
      String(role).trim() || "Software Engineer",
      resolvedRole,
      String(department || "Engineering"),
      avatarColor,
      getInitials(cleanName),
      String(location).trim() || "Remote"
    );

  const newUserId = Number(result.lastInsertRowid);
  logActivity(
    req.user.id,
    "provisioned account & password for",
    "user",
    String(newUserId),
    cleanName
  );

  createNotification(
    newUserId,
    req.user.id,
    "Welcome to TeamFlow",
    `Your account was provisioned with ${resolvedRole} access by ${req.user.name}.`,
    "info"
  );

  const created = formatTeamMembers().find((m) => m.id === newUserId);
  return res.status(201).json({ member: created });
});

/**
 * PATCH /api/team/:id/role
 * Updates a member's RBAC access role (Admin only).
 */
router.patch("/:id/role", requirePermission("manage_roles"), (req, res) => {
  const memberId = Number(req.params.id);
  const { accessRole } = req.body || {};

  if (!ROLES.includes(accessRole)) {
    return res.status(400).json({ error: "Invalid role." });
  }

  const target = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(memberId);
  if (!target) {
    return res.status(404).json({ error: "Member not found." });
  }

  db.prepare("UPDATE users SET access_role = ? WHERE id = ?").run(accessRole, memberId);
  logActivity(
    req.user.id,
    `updated role to ${accessRole} for`,
    "user",
    String(memberId),
    target.name
  );

  createNotification(
    memberId,
    req.user.id,
    "Role updated",
    `${req.user.name} updated your workspace access role to ${accessRole}.`,
    "info"
  );

  const updated = formatTeamMembers().find((m) => m.id === memberId);
  return res.json({ member: updated });
});

/**
 * PATCH /api/team/:id/password
 * Resets a member's login password securely using bcrypt (Admin only).
 */
router.patch("/:id/password", requirePermission("manage_passwords"), (req, res) => {
  const memberId = Number(req.params.id);
  const { password = "" } = req.body || {};

  if (String(password).length < 6) {
    return res.status(400).json({
      error: "Password must be at least 6 characters.",
    });
  }

  const target = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(memberId);
  if (!target) {
    return res.status(404).json({ error: "Member not found." });
  }

  const hash = bcrypt.hashSync(String(password), 10);
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, memberId);

  logActivity(
    req.user.id,
    "issued a new password for",
    "user",
    String(memberId),
    target.name
  );

  return res.json({ ok: true, email: target.email });
});

export default router;
