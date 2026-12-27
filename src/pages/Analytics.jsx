import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Activity,
  Award,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  ListChecks,
} from "lucide-react";
import StatCard from "../components/StatCard";
import { ROLE_BADGE_STYLES } from "../data/authConfig";

const STATUS_BAR_COLOR = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-blue-500",
  Review: "bg-amber-500",
  Done: "bg-emerald-500",
};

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

function Analytics() {
  const { analytics, activities, searchQuery } = useOutletContext();
  const [activityFilter, setActivityFilter] = useState("all");

  const summary = analytics?.summary || {
    totalTasks: 0,
    completionRate: 0,
    statusBreakdown: { "To Do": 0, "In Progress": 0, Review: 0, Done: 0 },
  };
  const memberPerformance = analytics?.memberPerformance || [];
  const projectProgress = analytics?.projectProgress || [];

  const query = searchQuery.trim().toLowerCase();
  const filteredActivities = activities.filter((item) => {
    const matchesType =
      activityFilter === "all" || item.targetType === activityFilter;
    const matchesQuery =
      !query ||
      item.user.toLowerCase().includes(query) ||
      item.action.toLowerCase().includes(query) ||
      item.target.toLowerCase().includes(query);
    return matchesType && matchesQuery;
  });

  const topPerformer = memberPerformance[0];

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Overall Completion"
          value={`${summary.completionRate}%`}
          change={`${summary.statusBreakdown.Done}/${summary.totalTasks} tasks`}
          trend="up"
          color="emerald"
          subtitle="Verified Done across sprint"
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
        <StatCard
          title="In Review Queue"
          value={summary.statusBreakdown.Review || 0}
          change="Awaiting authority tick"
          trend="up"
          color="amber"
          subtitle="Submitted by members"
          icon={<ListChecks className="w-5 h-5" />}
        />
        <StatCard
          title="Active Projects"
          value={projectProgress.length}
          change="Live SQLite metrics"
          trend="up"
          color="blue"
          subtitle="Auto-tracked progress"
          icon={<FolderKanban className="w-5 h-5" />}
        />
        <StatCard
          title="Top Contributor"
          value={topPerformer?.name?.split(" ")[0] || "—"}
          change={`${topPerformer?.completed || 0} done`}
          trend="up"
          color="violet"
          subtitle={`${topPerformer?.avgProgress || 0}% avg progress`}
          icon={<Award className="w-5 h-5" />}
        />
      </section>

      {/* Task Distribution + Project Progress Tracking */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Task Status Distribution
            </h3>
          </div>

          <div className="space-y-4">
            {Object.entries(summary.statusBreakdown).map(([status, count]) => {
              const pct =
                summary.totalTasks > 0
                  ? Math.round((count / summary.totalTasks) * 100)
                  : 0;

              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {status}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        STATUS_BAR_COLOR[status] || "bg-blue-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Project Progress Tracking
          </h3>
          <div className="space-y-3.5">
            {projectProgress.map((proj) => (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-100 dark:border-slate-800 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-2">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {proj.name}
                    </span>
                    <span className="ml-2 text-xs text-slate-400">
                      ({proj.tasksDone}/{proj.tasksTotal} tasks done)
                    </span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {proj.progress}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      proj.progress === 100
                        ? "bg-emerald-500"
                        : "bg-gradient-to-r from-blue-600 to-indigo-500"
                    }`}
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Performance Analytics Table */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs overflow-x-auto">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Team Performance Analytics
        </h3>

        <table className="w-full min-w-[620px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3 pr-4 font-semibold">Member</th>
              <th className="py-3 px-3 font-semibold">Role</th>
              <th className="py-3 px-3 text-center font-semibold">Assigned</th>
              <th className="py-3 px-3 text-center font-semibold">Active</th>
              <th className="py-3 px-3 text-center font-semibold">In Review</th>
              <th className="py-3 px-3 text-center font-semibold">Done</th>
              <th className="py-3 pl-3 font-semibold">Avg Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {memberPerformance.map((member) => (
              <tr key={member.id}>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${member.avatarColor} text-xs font-bold text-white`}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {member.name}
                      </p>
                      <p className="text-xs text-slate-400">{member.department}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      ROLE_BADGE_STYLES[member.accessRole] || ROLE_BADGE_STYLES.Viewer
                    }`}
                  >
                    {member.accessRole}
                  </span>
                </td>
                <td className="py-3 px-3 text-center font-medium">
                  {member.totalAssigned}
                </td>
                <td className="py-3 px-3 text-center text-blue-600 dark:text-blue-400 font-semibold">
                  {member.active}
                </td>
                <td className="py-3 px-3 text-center text-amber-600 dark:text-amber-400 font-semibold">
                  {member.inReview}
                </td>
                <td className="py-3 px-3 text-center text-emerald-600 dark:text-emerald-400 font-semibold">
                  {member.completed}
                </td>
                <td className="py-3 pl-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500"
                        style={{ width: `${member.avgProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold">{member.avgProgress}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Complete Workspace Activity Log */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Complete Activity Logs
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "All Events" },
              { id: "task", label: "Tasks" },
              { id: "project", label: "Projects" },
              { id: "user", label: "Members & Roles" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivityFilter(tab.id)}
                className={`rounded-xl px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  activityFilter === tab.id
                    ? "bg-slate-900 dark:bg-blue-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
          {filteredActivities.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No matching activity events found.
            </p>
          ) : (
            filteredActivities.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.color} text-xs font-bold text-white`}
                  >
                    {item.initials}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 truncate">
                    <span className="font-semibold">{item.user}</span>{" "}
                    <span className="text-slate-400">({item.actorRole})</span>{" "}
                    {item.action}{" "}
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {item.target}
                    </span>
                  </p>
                </div>
                <span className="text-xs text-slate-400 pl-11 sm:pl-0 shrink-0">
                  {formatTime(item.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Analytics;
