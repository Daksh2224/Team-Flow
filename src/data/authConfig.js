export const ROLES = ["Admin", "Manager", "Member", "Viewer"];

export const ROLE_PERMISSIONS = {
  Admin: [
    "view_dashboard",
    "create_project",
    "create_task",
    "assign_task",
    "edit_task",
    "update_own_task",
    "tick_checkbox",
    "delete_task",
    "invite_member",
    "manage_roles",
    "manage_passwords",
  ],
  Manager: [
    "view_dashboard",
    "create_project",
    "create_task",
    "assign_task",
    "edit_task",
    "update_own_task",
    "tick_checkbox",
    "delete_task",
    "invite_member",
  ],
  Member: ["view_dashboard", "update_own_task"],
  Viewer: ["view_dashboard"],
};

export const ROLE_DESCRIPTIONS = {
  Admin:
    "Full control: create projects/tasks, tick completion checkboxes, assign roles, and reset member passwords.",
  Manager:
    "Can create projects/tasks, update any task, tick completion checkboxes, and provision members.",
  Member:
    "Works on assigned tasks and updates progress/status on the portal. Final completion tick requires Admin/Manager.",
  Viewer:
    "Read-only visibility across dashboards, Kanban boards, analytics, and team directory.",
};

export const ROLE_BADGE_STYLES = {
  Admin:
    "bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300 ring-1 ring-purple-500/20",
  Manager:
    "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 ring-1 ring-blue-500/20",
  Member:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 ring-1 ring-emerald-500/20",
  Viewer:
    "bg-slate-100 text-slate-700 dark:bg-slate-700/60 dark:text-slate-300 ring-1 ring-slate-500/20",
};

/**
 * Display-only seeded account directory shown on the Login screen so
 * reviewers know which emails exist (passwords are verified server-side via bcrypt).
 */
export const SEEDED_DIRECTORY = [
  {
    name: "Rahul Sharma",
    email: "rahul@teamflow.io",
    role: "Admin",
    initials: "RS",
    avatarColor: "from-blue-500 to-indigo-600",
  },
  {
    name: "Neha Verma",
    email: "neha@teamflow.io",
    role: "Manager",
    initials: "NV",
    avatarColor: "from-amber-500 to-orange-600",
  },
  {
    name: "Priya Nair",
    email: "priya@teamflow.io",
    role: "Member",
    initials: "PN",
    avatarColor: "from-fuchsia-500 to-pink-600",
  },
  {
    name: "Jay Mehta",
    email: "jay@teamflow.io",
    role: "Viewer",
    initials: "JM",
    avatarColor: "from-violet-500 to-purple-600",
  },
];
