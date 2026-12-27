import { Router } from "express";
import { db } from "../db/database.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authenticateJWT);

/**
 * GET /api/notifications
 * Returns notifications for the currently authenticated user.
 */
router.get("/notifications", (req, res) => {
  const notifications = db
    .prepare(`
      SELECT
        n.id,
        n.title,
        n.message,
        n.type,
        n.is_read AS isRead,
        n.created_at AS createdAt,
        actor.name AS actorName,
        actor.initials AS actorInitials
      FROM notifications n
      LEFT JOIN users actor ON actor.id = n.actor_id
      WHERE n.recipient_id = ?
      ORDER BY n.created_at DESC, n.id DESC
      LIMIT 25
    `)
    .all(req.user.id)
    .map((row) => ({ ...row, isRead: Boolean(row.isRead) }));

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return res.json({ notifications, unreadCount });
});

/**
 * PATCH /api/notifications/read-all
 */
router.patch("/notifications/read-all", (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE recipient_id = ?").run(
    req.user.id
  );
  return res.json({ ok: true });
});

/**
 * PATCH /api/notifications/:id/read
 */
router.patch("/notifications/:id/read", (req, res) => {
  const notificationId = Number(req.params.id);
  db.prepare(
    "UPDATE notifications SET is_read = 1 WHERE id = ? AND recipient_id = ?"
  ).run(notificationId, req.user.id);
  return res.json({ ok: true });
});

/**
 * GET /api/activities
 * Returns recent workspace activity logs visible to every team member.
 */
router.get("/activities", (_req, res) => {
  const activities = db
    .prepare(`
      SELECT
        a.id,
        a.action,
        a.target_type AS targetType,
        a.target_id AS targetId,
        a.target_label AS target,
        a.created_at AS createdAt,
        COALESCE(u.name, 'System') AS user,
        COALESCE(u.initials, 'TF') AS initials,
        COALESCE(u.avatar_color, 'from-blue-500 to-indigo-600') AS color,
        COALESCE(u.access_role, 'Member') AS actorRole
      FROM activity_logs a
      LEFT JOIN users u ON u.id = a.actor_id
      ORDER BY a.created_at DESC, a.id DESC
      LIMIT 40
    `)
    .all();

  return res.json({ activities });
});

export default router;
