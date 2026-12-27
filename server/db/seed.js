import bcrypt from "bcryptjs";
import { db } from "./database.js";

/**
 * Seeds initial users (with bcrypt-hashed passwords), projects, tasks,
 * activity logs, and notifications when the database is empty.
 */
export function seedDatabaseIfEmpty() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM users").get();
  if (count > 0) return;

  const defaultHash = bcrypt.hashSync("password123", 10);

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, job_title, access_role, department, status, avatar_color, initials, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedUsers = [
    [1, "Rahul Sharma", "rahul@teamflow.io", defaultHash, "Frontend Lead", "Admin", "Engineering", "online", "from-blue-500 to-indigo-600", "RS", "Bengaluru, IN"],
    [2, "Priya Nair", "priya@teamflow.io", defaultHash, "Senior UI/UX Designer", "Member", "Design", "online", "from-fuchsia-500 to-pink-600", "PN", "Mumbai, IN"],
    [3, "Amit Patel", "amit@teamflow.io", defaultHash, "Backend Architect", "Member", "Engineering", "busy", "from-emerald-500 to-teal-600", "AP", "Pune, IN"],
    [4, "Neha Verma", "neha@teamflow.io", defaultHash, "Product Manager", "Manager", "Product", "online", "from-amber-500 to-orange-600", "NV", "Delhi, IN"],
    [5, "Jay Mehta", "jay@teamflow.io", defaultHash, "Full-Stack Engineer", "Viewer", "Engineering", "offline", "from-violet-500 to-purple-600", "JM", "Ahmedabad, IN"],
    [6, "Ananya Roy", "ananya@teamflow.io", defaultHash, "QA & Release Engineer", "Member", "Engineering", "online", "from-cyan-500 to-sky-600", "AR", "Hyderabad, IN"],
  ];

  for (const row of seedUsers) {
    insertUser.run(...row);
  }

  const insertProject = db.prepare(`
    INSERT INTO projects (id, name, description, status, priority, due_date, category, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedProjects = [
    ["TF-101", "TeamFlow Web Portal v2", "Redesigning the core workspace with responsive navigation, Kanban boards, and dark mode.", "In Progress", "High", "2026-12-24", "Frontend", 1],
    ["TF-102", "API Gateway & Auth Service", "JWT authentication, role-based workspace permissions, and normalized SQLite APIs.", "In Progress", "High", "2026-12-28", "Backend", 4],
    ["TF-103", "Design System Tokens", "Unified typography, spacing scales, Tailwind v4 theme variables, and accessible specs.", "Completed", "Medium", "2026-12-10", "Design", 2],
    ["TF-104", "Mobile Companion App", "Cross-platform notifications, quick task capture, and sprint check-in views.", "Planning", "Medium", "2027-01-15", "Mobile", 4],
    ["TF-105", "Automated E2E Test Suite", "Regression coverage for dashboard flows, Kanban actions, and mobile menus.", "In Progress", "Low", "2026-12-30", "QA", 6],
  ];

  for (const row of seedProjects) {
    insertProject.run(...row);
  }

  const insertProjectMember = db.prepare(`
    INSERT INTO project_members (project_id, user_id) VALUES (?, ?)
  `);

  const memberLinks = [
    ["TF-101", 1], ["TF-101", 2], ["TF-101", 4],
    ["TF-102", 3], ["TF-102", 5], ["TF-102", 6],
    ["TF-103", 2], ["TF-103", 1],
    ["TF-104", 4], ["TF-104", 5], ["TF-104", 2],
    ["TF-105", 6], ["TF-105", 3],
  ];

  for (const link of memberLinks) {
    insertProjectMember.run(...link);
  }

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, title, project_id, assignee_id, status, progress, priority, due_date, tag, last_updated_by, last_updated_at, checked_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), ?)
  `);

  const seedTasks = [
    ["TSK-201", "Implement responsive collapsible sidebar drawer", "TF-101", 1, "Done", 100, "High", "2026-12-18", "UI/UX", 1, "-3 hours", 1],
    ["TSK-202", "Design interactive Kanban board card states", "TF-101", 2, "In Progress", 60, "High", "2026-12-20", "Design", 2, "-1 hour", null],
    ["TSK-203", "Configure JWT authentication & RBAC middleware", "TF-102", 3, "In Progress", 55, "High", "2026-12-22", "Backend", 3, "-45 minutes", null],
    ["TSK-204", "Finalize Q1 sprint roadmap & milestones", "TF-104", 4, "To Do", 15, "Medium", "2026-12-27", "Planning", 4, "-1 day", null],
    ["TSK-205", "Add regression tests for Tasks Kanban flow", "TF-105", 6, "Review", 90, "Medium", "2026-12-23", "Testing", 6, "-25 minutes", null],
    ["TSK-206", "Optimize dashboard bundle & route splitting", "TF-101", 2, "To Do", 0, "Low", "2026-12-26", "Performance", 4, "-4 hours", null],
    ["TSK-207", "Audit contrast ratios for dark mode badges", "TF-103", 2, "Done", 100, "Medium", "2026-12-09", "Accessibility", 4, "-1 day", 4],
    ["TSK-208", "Set up normalized SQLite database schema", "TF-102", 3, "Review", 85, "High", "2026-12-21", "Database", 3, "-15 minutes", null],
  ];

  for (const row of seedTasks) {
    insertTask.run(...row);
  }

  const insertActivity = db.prepare(`
    INSERT INTO activity_logs (actor_id, action, target_type, target_id, target_label, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now', ?))
  `);

  const seedLogs = [
    [1, "ticked completion checkbox for", "task", "TSK-201", "Implement responsive collapsible sidebar drawer", "-3 hours"],
    [6, "updated progress (90% • Review) on", "task", "TSK-205", "Add regression tests for Tasks Kanban flow", "-25 minutes"],
    [3, "updated progress (85% • Review) on", "task", "TSK-208", "Set up normalized SQLite database schema", "-15 minutes"],
    [2, "updated progress (60% • In Progress) on", "task", "TSK-202", "Design interactive Kanban board card states", "-1 hour"],
  ];

  for (const row of seedLogs) {
    insertActivity.run(...row);
  }

  const insertNotification = db.prepare(`
    INSERT INTO notifications (recipient_id, actor_id, title, message, type, is_read)
    VALUES (?, ?, ?, ?, ?, 0)
  `);

  // Seed initial unread notifications for Admins/Managers/Members
  insertNotification.run(1, 6, "Task ready for review", "Ananya Roy moved 'Add regression tests for Tasks Kanban flow' to Review (90%).", "review");
  insertNotification.run(4, 3, "Task ready for review", "Amit Patel moved 'Set up normalized SQLite database schema' to Review (85%).", "review");
  insertNotification.run(2, 4, "Task assigned", "Neha Verma assigned 'Optimize dashboard bundle & route splitting' to you.", "assignment");
  insertNotification.run(3, 1, "Sprint milestone", "API Gateway & Auth Service is now at 70% average task progress.", "info");
}
