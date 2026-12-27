import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Users,
  BarChart3,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  LogOut,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SidebarButton from "./Sidebarbutton";
import { useAuth } from "../context/useAuth";
import { ROLE_BADGE_STYLES } from "../data/authConfig";

function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  counts = {},
}) {
  const { currentUser, hasPermission, logout } = useAuth();
  const navigate = useNavigate();

  const canManageRoles = hasPermission("manage_roles");
  const velocity = counts.avgProgress ?? 0;

  const navItems = [
    { name: "Dashboard", to: "/", icon: <LayoutDashboard className="w-5 h-5" /> },
    {
      name: "Projects",
      to: "/projects",
      icon: <FolderKanban className="w-5 h-5" />,
      badge: counts.projects,
    },
    {
      name: "Tasks",
      to: "/tasks",
      icon: <ListTodo className="w-5 h-5" />,
      badge: counts.openTasks,
    },
    {
      name: "Team",
      to: "/team",
      icon: <Users className="w-5 h-5" />,
      badge: counts.team,
    },
    {
      name: "Analytics",
      to: "/analytics",
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      name: "Access Control",
      to: "/access",
      icon: <ShieldCheck className="w-5 h-5" />,
      badge: canManageRoles ? "Admin" : <Lock className="w-3 h-3" />,
    },
  ];

  const handleLogout = async () => {
    onCloseMobile?.();
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      <div
        onClick={onCloseMobile}
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Responsive Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-dvh bg-slate-900 text-slate-100 border-r border-slate-800/80 flex flex-col justify-between transition-all duration-300 ease-in-out shrink-0 ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } w-64 ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div
            className={`flex items-center border-b border-slate-800/80 h-16 px-4 ${
              collapsed ? "lg:justify-center" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-600/30">
                <Zap className="w-5 h-5 text-white" />
              </div>
              {(!collapsed || mobileOpen) && (
                <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
                  <h1 className="text-lg font-bold tracking-tight text-white leading-none">
                    TeamFlow
                  </h1>
                  <p className="text-[11px] text-slate-400 mt-0.5">Workspace Pro</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>

            {!collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {collapsed && (
            <div className="hidden lg:flex justify-center pt-3">
              <button
                type="button"
                onClick={onToggleCollapse}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
                title="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Navigation Section */}
          <div className="p-3.5 flex flex-col gap-1.5">
            <p
              className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              Workspace
            </p>

            {navItems.map((item) => (
              <SidebarButton
                key={item.name}
                icon={item.icon}
                name={item.name}
                to={item.to}
                badge={item.badge}
                collapsed={collapsed && !mobileOpen}
                onClick={onCloseMobile}
              />
            ))}
          </div>
        </div>

        {/* Bottom Sprint Card & Authenticated User Profile */}
        <div className="p-3.5 space-y-3 border-t border-slate-800/80">
          {(!collapsed || mobileOpen) && (
            <div
              className={`rounded-xl bg-gradient-to-br from-slate-800/90 to-slate-800/40 p-3.5 ring-1 ring-white/5 ${
                collapsed ? "lg:hidden" : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  Sprint Completion
                </span>
                <span className="text-blue-400 font-semibold">{velocity}%</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-700/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-400 transition-all duration-500"
                  style={{ width: `${velocity}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Calculated live from workspace tasks
              </p>
            </div>
          )}

          <div
            className={`flex items-center rounded-xl p-2 bg-slate-800/50 ${
              collapsed && !mobileOpen ? "justify-center flex-col gap-2" : "justify-between gap-2"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${
                    currentUser?.avatarColor || "from-blue-500 to-indigo-600"
                  } text-xs font-bold text-white`}
                >
                  {currentUser?.initials || "TF"}
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>

              {(!collapsed || mobileOpen) && (
                <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
                  <p className="truncate text-sm font-medium text-white">
                    {currentUser?.name || "Guest"}
                  </p>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2 py-0.2 text-[10px] font-semibold ${
                      ROLE_BADGE_STYLES[currentUser?.role] || ROLE_BADGE_STYLES.Viewer
                    }`}
                  >
                    {currentUser?.role || "Viewer"}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
