export const ROLES = ["Admin", "Manager", "Member", "Viewer"];

/**
 * Single source of truth for Role-Based Access Control (RBAC).
 * Used by backend middleware and sent to the frontend on login / /me.
 */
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

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Viewer;
}
