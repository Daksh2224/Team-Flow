import { Link, useOutletContext } from "react-router-dom";
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Users,
  ArrowRight,
  Clock,
  Check,
  Sparkles,
  ShieldCheck,
  Lock,
} from "lucide-react";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/useAuth";
import { ROLE_BADGE_STYLES } from "../data/authConfig";

function formatTime(ts) {
  if (!ts) return "Recently";
  const parsed = new Date(ts.includes("T") ? ts : `${ts.replace(" ", "T")}Z`);
  if (Number.isNaN(parsed.getTime())) return ts;
  return parsed.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function Dashboard() {
  const {
    projects,
    tasks,
    teamMembers,
    activities,
    searchQuery,
    tickTaskCheckbox,
    isTaskAssignedToCurrentUser,
  } = useOutletContext();
  const { currentUser, hasPermission } = useAuth();
  const canTickCheckbox = hasPermission("tick_checkbox");

  const query = searchQuery.trim().toLowerCase();
  const visibleProjects = query
    ? projects.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      )
    : projects;
  const visibleTasks = query
    ? tasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query) ||
          t.project.toLowerCase().includes(query)
      )
    : tasks;

  const completedTasks = tasks.filter((t) => t.status === "Done").length;
  const openTasks = tasks.filter((t) => t.status !== "Done");
  const myAssignedTasks = tasks.filter((t) => isTaskAssignedToCurrentUser(t)).length;
  const onlineCount = teamMembers.filter((m) => m.status === "online").length;

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 sm:p-7 text-white shadow-lg">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-200 ring-1 ring-blue-400/30">
                <Sparkles className="w-3.5 h-3.5" />
                Q4 Release Sprint • Active
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  ROLE_BADGE_STYLES[currentUser?.role] || ROLE_BADGE_STYLES.Viewer
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {currentUser?.role} Access
              </span>
            </div>
            <h3 className="mt-3 text-xl sm:text-2xl font-bold tracking-tight">
              Welcome back to TeamFlow, {currentUser?.name?.split(" ")[0] || "Team"}!
            </h3>
            <p className="mt-1 text-sm text-slate-300 max-w-xl">
              {myAssignedTasks > 0
                ? `You have ${myAssignedTasks} assigned tasks, and ${openTasks.length} open tasks across ${projects.length} projects.`
                : `Your team has ${openTasks.length} open tasks across ${projects.length} projects, with ${onlineCount} members online.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/analytics"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition-colors"
            >
              Team Analytics
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition-colors"
            >
              Open Kanban Board
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-blue-500/20 blur-3xl" />
      </section>

      {/* Stat Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Active Projects"
          value={projects.length}
          change="Live SQLite sync"
          trend="up"
          color="blue"
          subtitle="Auto-calculated progress"
          icon={<FolderKanban className="w-5 h-5" />}
        />
        <StatCard
          title="Open Tasks"
          value={openTasks.length}
          change={`${tasks.length} total`}
          trend="up"
          color="amber"
          subtitle="In sprint backlog"
          icon={<ListTodo className="w-5 h-5" />}
        />
        <StatCard
          title="Verified Done"
          value={completedTasks}
          change="Authority ticked"
          trend="up"
          color="emerald"
          subtitle="Approved by Admin/Manager"
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          title="Team Members"
          value={teamMembers.length}
          change={`${onlineCount} online`}
          trend="up"
          color="violet"
          subtitle="JWT-authenticated users"
          icon={<Users className="w-5 h-5" />}
        />
      </section>

      {/* Main Content Split: Project Health + Live Task Status */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Projects Progress */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Project Momentum
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time progress computed from linked tasks
              </p>
            </div>
            <Link
              to="/projects"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              All projects <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {visibleProjects.slice(0, 4).map((project) => (
              <div
                key={project.id}
                className="rounded-xl border border-slate-100 dark:border-slate-800/90 bg-slate-50/70 dark:bg-slate-800/40 p-4 hover:border-blue-200 dark:hover:border-blue-500/30 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-400">
                        {project.id}
                      </span>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {project.name}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {project.tasksDone}/{project.tasksTotal} tasks done • Due{" "}
                      {project.dueDate}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      project.status === "Completed"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                        : project.status === "In Progress"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        project.progress === 100
                          ? "bg-emerald-500"
                          : "bg-gradient-to-r from-blue-600 to-indigo-500"
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 w-9 text-right">
                    {project.progress}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Task Status & Authority Checkboxes */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Live Task Updates
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {canTickCheckbox
                    ? "Tick checkbox to approve & mark Done"
                    : "Completion tick requires Admin/Manager"}
                </p>
              </div>
              <Link
                to="/tasks"
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                Work on tasks <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {visibleTasks.slice(0, 5).map((task) => {
                const isDone = task.status === "Done";
                const assignee = teamMembers.find((m) => m.id === task.assigneeId);

                return (
                  <div
                    key={task.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <button
                      type="button"
                      disabled={!canTickCheckbox}
                      onClick={() => tickTaskCheckbox(task.id)}
                      title={
                        canTickCheckbox
                          ? isDone
                            ? "Uncheck & reopen task"
                            : "Tick completion checkbox (Authority)"
                          : "Only Admin or Manager has authority to tick completion"
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        canTickCheckbox
                          ? "cursor-pointer"
                          : "opacity-65 cursor-not-allowed"
                      } ${
                        isDone
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                      }`}
                    >
                      {isDone ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : !canTickCheckbox ? (
                        <Lock className="w-2.5 h-2.5 text-slate-400" />
                      ) : null}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-sm font-medium truncate ${
                            isDone
                              ? "line-through text-slate-400"
                              : "text-slate-800 dark:text-slate-100"
                          }`}
                        >
                          {task.title}
                        </p>
                        <span className="shrink-0 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          {task.progress ?? (isDone ? 100 : 0)}%
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>Assigned: {assignee?.name || "Unassigned"}</span>
                        <span>•</span>
                        <span className="font-medium text-slate-600 dark:text-slate-300">
                          {task.status}
                        </span>
                      </div>

                      <p className="mt-1 text-[10px] text-slate-400 truncate">
                        {isDone && task.checkedBy
                          ? `Ticked by ${task.checkedBy} (${task.checkedByRole})`
                          : `Updated by ${task.lastUpdatedBy || "Team"} (${task.lastUpdatedRole || "Member"}) • ${formatTime(task.lastUpdatedAt)}`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Strip: Shared Activity Logs + Team Pulse */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Shared Activity Log (Visible to All Members)
            </h3>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Full log
            </Link>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.color} text-xs font-bold text-white`}
                >
                  {item.initials}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-slate-700 dark:text-slate-200 truncate">
                    <span className="font-semibold">{item.user}</span>{" "}
                    <span className="text-slate-500 dark:text-slate-400">
                      {item.action}
                    </span>{" "}
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {item.target}
                    </span>
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-400">
                  {formatTime(item.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Team Pulse
            </h3>
            <Link
              to="/team"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Directory
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {teamMembers.slice(0, 4).map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3"
              >
                <div className="relative shrink-0">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${member.avatarColor} text-xs font-bold text-white`}
                  >
                    {member.initials}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                      member.status === "online"
                        ? "bg-emerald-500"
                        : member.status === "busy"
                          ? "bg-amber-500"
                          : "bg-slate-400"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {member.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            All updates persist in SQLite and sync across roles.
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
