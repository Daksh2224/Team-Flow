import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { AlertCircle, Loader2, X } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import QuickTaskModal from "../components/QuickTaskModal";
import { useAuth } from "../context/useAuth";
import { useWorkspaceData } from "../hooks/useWorkspaceData";

const SIDEBAR_KEY = "teamflow_sidebar_collapsed";

function DashboardLayout() {
  const { hasPermission } = useAuth();
  const workspace = useWorkspaceData();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SIDEBAR_KEY) || "false");
    } catch {
      return false;
    }
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quickTaskOpen, setQuickTaskOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, JSON.stringify(sidebarCollapsed));
    } catch {
      // ignore storage errors
    }
  }, [sidebarCollapsed]);

  const openTasksCount = workspace.tasks.filter((t) => t.status !== "Done").length;
  const avgProgress = workspace.analytics?.summary?.completionRate ?? 0;

  return (
    <div className="min-h-dvh flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        counts={{
          projects: workspace.projects.length,
          openTasks: openTasksCount,
          team: workspace.teamMembers.length,
          avgProgress,
        }}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onQuickAddTask={() => {
            if (hasPermission("create_task")) setQuickTaskOpen(true);
          }}
          notifications={workspace.notifications}
          unreadCount={workspace.unreadCount}
          onMarkNotificationRead={workspace.markNotificationRead}
          onMarkAllNotificationsRead={workspace.markAllNotificationsRead}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {workspace.error && (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-700 dark:text-rose-300">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{workspace.error}</span>
              </div>
              <button
                type="button"
                onClick={workspace.clearError}
                className="rounded-lg p-1 hover:bg-rose-200/50 dark:hover:bg-rose-500/20 cursor-pointer"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {workspace.loading ? (
            <div className="min-h-[50vh] flex items-center justify-center">
              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                Loading workspace from database...
              </div>
            </div>
          ) : (
            <Outlet context={{ searchQuery, ...workspace }} />
          )}
        </main>
      </div>

      {hasPermission("create_task") && (
        <QuickTaskModal
          open={quickTaskOpen}
          onClose={() => setQuickTaskOpen(false)}
          projects={workspace.projects}
          teamMembers={workspace.teamMembers}
          onSubmit={workspace.addTask}
        />
      )}
    </div>
  );
}

export default DashboardLayout;
