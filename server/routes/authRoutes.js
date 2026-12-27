import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db/database.js";
import { env } from "../config/env.js";
import { getPermissionsForRole } from "../config/permissions.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";
import {
  getInitials,
  logActivity,
  notifyAdminsAndManagers,
} from "../services/workspaceHelpers.js";

const router = Router();

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-fuchsia-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-cyan-500 to-sky-600",
];

/**
 * POST /api/auth/register
 * Allows a new team member to register directly.
 * Always assigns the safe default 'Member' role (only an Admin can promote roles).
 */
router.post("/register", (req, res) => {
  const {
    name = "",
    email = "",
    password = "",
    title = "Team Contributor",
    department = "Engineering",
    location = "Remote",
  } = req.body || {};

  const cleanName = String(name).trim();
  const cleanEmail = String(email).trim().toLowerCase();

  if (!cleanName || !cleanEmail || String(password).length < 6) {
    return res.status(400).json({
      error: "Name, valid email, and password (at least 6 characters) are required.",
    });
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  const avatarColor = AVATAR_COLORS[count % AVATAR_COLORS.length];
  const passwordHash = bcrypt.hashSync(String(password), 10);
  const initials = getInitials(cleanName);
  const accessRole = "Member";
  const safeDepartment = ["Engineering", "Design", "Product"].includes(department)
    ? department
    : "Engineering";

  const result = db
    .prepare(`
      INSERT INTO users (name, email, password_hash, job_title, access_role, department, status, avatar_color, initials, location)
      VALUES (?, ?, ?, ?, ?, ?, 'online', ?, ?, ?)
    `)
    .run(
      cleanName,
      cleanEmail,
      passwordHash,
      String(title).trim() || "Team Contributor",
      accessRole,
      safeDepartment,
      avatarColor,
      initials,
      String(location).trim() || "Remote"
    );

  const userId = Number(result.lastInsertRowid);
  const permissions = getPermissionsForRole(accessRole);
  const token = jwt.sign(
    { sub: userId, email: cleanEmail, role: accessRole },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  logActivity(userId, "joined TeamFlow as a new Member:", "user", String(userId), cleanName);
  notifyAdminsAndManagers(
    userId,
    "New team member registered",
    `${cleanName} (${cleanEmail}) registered directly with Member access.`,
    "info"
  );

  return res.status(201).json({
    token,
    user: {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      title: String(title).trim() || "Team Contributor",
      role: accessRole,
      department: safeDepartment,
      status: "online",
      avatarColor,
      initials,
      location: String(location).trim() || "Remote",
      permissions,
    },
  });
});

/**
 * POST /api/auth/login
 * Verifies user email + bcrypt password hash and issues a signed JWT.
 */
router.post("/login", (req, res) => {
  const { email = "", password = "" } = req.body || {};
  const cleanEmail = String(email).trim().toLowerCase();

  if (!cleanEmail || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = db
    .prepare(`
      SELECT id, name, email, password_hash, job_title, access_role, department, status, avatar_color, initials, location
      FROM users
      WHERE email = ?
    `)
    .get(cleanEmail);

  if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
    return res.status(401).json({
      error: "Invalid email or password. Use the credentials issued by your Admin.",
    });
  }

  // Mark member online on login
  db.prepare("UPDATE users SET status = 'online' WHERE id = ?").run(user.id);

  const permissions = getPermissionsForRole(user.access_role);
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.access_role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      title: user.job_title,
      role: user.access_role,
      department: user.department,
      status: "online",
      avatarColor: user.avatar_color,
      initials: user.initials,
      location: user.location,
      permissions,
    },
  });
});

/**
 * GET /api/auth/me
 * Returns the authenticated user's fresh profile and permissions.
 */
router.get("/me", authenticateJWT, (req, res) => {
  return res.json({ user: req.user });
});

/**
 * POST /api/auth/logout
 * Updates member presence to offline.
 */
router.post("/logout", authenticateJWT, (req, res) => {
  db.prepare("UPDATE users SET status = 'offline' WHERE id = ?").run(req.user.id);
  return res.json({ ok: true });
});

export default router;
