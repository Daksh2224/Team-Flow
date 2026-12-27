import { db } from "../db/database.js";

export function logActivity(actorId, action, targetType, targetId, targetLabel) {
  db.prepare(`
    INSERT INTO activity_logs (actor_id, action, target_type, target_id, target_label)
    VALUES (?, ?, ?, ?, ?)
  `).run(actorId, action, targetType, targetId, targetLabel);
}

export function createNotification(recipientId, actorId, title, message, type = "info") {
  if (!recipientId || recipientId === actorId) return;
  db.prepare(`
    INSERT INTO notifications (recipient_id, actor_id, title, message, type)
    VALUES (?, ?, ?, ?, ?)
  `).run(recipientId, actorId, title, message, type);
}

export function notifyAdminsAndManagers(actorId, title, message, type = "review") {
  const authorities = db
    .prepare("SELECT id FROM users WHERE access_role IN ('Admin', 'Manager')")
    .all();

  for (const row of authorities) {
    if (row.id !== actorId) {
      createNotification(row.id, actorId, title, message, type);
    }
  }
}

export function getInitials(name) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "TF"
  );
}
