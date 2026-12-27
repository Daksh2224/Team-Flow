import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { getPermissionsForRole } from "../config/permissions.js";
import { db } from "../db/database.js";

/**
 * Verifies the Bearer JWT from the Authorization header and loads
 * the fresh user record from SQLite so role changes take effect immediately.
 */
export function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication token required." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication token required." });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = db
      .prepare(`
        SELECT id, name, email, job_title, access_role, department, status, avatar_color, initials, location
        FROM users
        WHERE id = ?
      `)
      .get(payload.sub);

    if (!user) {
      return res.status(401).json({ error: "User account no longer exists." });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      title: user.job_title,
      role: user.access_role,
      department: user.department,
      status: user.status,
      avatarColor: user.avatar_color,
      initials: user.initials,
      location: user.location,
      permissions: getPermissionsForRole(user.access_role),
    };

    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session token." });
  }
}

/**
 * Middleware factory enforcing RBAC permission checks on protected API routes.
 */
export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated." });
    }

    if (!req.user.permissions.includes(permission)) {
      return res.status(403).json({
        error: `Forbidden: role '${req.user.role}' lacks '${permission}' permission.`,
      });
    }

    next();
  };
}
