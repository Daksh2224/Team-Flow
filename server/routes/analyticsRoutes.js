import { Router } from "express";
import { db } from "../db/database.js";
import { authenticateJWT } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authenticateJWT);

/**
 * GET /api/analytics
 * Computes team performance metrics, status distribution, and project progress.
 */
router.get("/", (_req, res) => {
  const statusRows = db
    .prepare("SELECT status, COUNT(*) AS count FROM tasks GROUP BY status")
    .all();

  const statusBreakdown = {
    "To Do": 0,
    "In Progress": 0,
    Review: 0,
    Done: 0,
  };
  for (const row of statusRows) {
    statusBreakdown[row.status] = row.count;
  }

  const totalTasks = Object.values(statusBreakdown).reduce((a, b) => a + b, 0);
  const completionRate =
    totalTasks > 0 ? Math.round((statusBreakdown.Done / totalTasks) * 100) : 0;

  const memberPerformance = db
    .prepare(`
      SELECT
        u.id,
        u.name,
        u.initials,
        u.avatar_color AS avatarColor,
        u.access_role AS accessRole,
        u.department,
        COUNT(t.id) AS totalAssigned,
        COALESCE(SUM(CASE WHEN t.status = 'Done' THEN 1 ELSE 0 END), 0) AS completed,
        COALESCE(SUM(CASE WHEN t.status = 'Review' THEN 1 ELSE 0 END), 0) AS inReview,
        COALESCE(SUM(CASE WHEN t.status IN ('To Do', 'In Progress') THEN 1 ELSE 0 END), 0) AS active,
        COALESCE(ROUND(AVG(t.progress)), 0) AS avgProgress
      FROM users u
      LEFT JOIN tasks t ON t.assignee_id = u.id
      GROUP BY u.id
      ORDER BY completed DESC, avgProgress DESC
    `)
    .all();

  const projectProgress = db
    .prepare(`
      SELECT
        p.id,
        p.name,
        p.category,
        p.status,
        COUNT(t.id) AS tasksTotal,
        COALESCE(SUM(CASE WHEN t.status = 'Done' THEN 1 ELSE 0 END), 0) AS tasksDone,
        COALESCE(ROUND(AVG(t.progress)), 0) AS progress
      FROM projects p
      LEFT JOIN tasks t ON t.project_id = p.id
      GROUP BY p.id
      ORDER BY progress DESC
    `)
    .all();

  return res.json({
    summary: {
      totalTasks,
      completionRate,
      statusBreakdown,
    },
    memberPerformance,
    projectProgress,
  });
});

export default router;
