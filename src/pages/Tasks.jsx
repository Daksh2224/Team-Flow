import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Columns3,
  List,
  Check,
  Trash2,
  Lock,
  UserCheck,
} from "lucide-react";
import KanbanBoard from "../components/KanbanBoard";
import QuickTaskModal from "../components/QuickTaskModal";
import { useAuth } from "../context/useAuth";

const COLUMNS = ["To Do", "In Progress", "Review", "Done"];
const WORK_STATUS_OPTIONS = ["To Do", "In Progress", "Review"];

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

function Tasks() {
  const {
    tasks,
    projects,
    teamMembers,
    searchQuery,
    isTaskAssignedToCurrentUser,
    canWorkOnTask,
    addTask,
    updateTaskProgress,
    tickTaskCheckbox,
    deleteTask,
  } = useOutletContext();
  const { currentUser, hasPermission } = useAuth();

  const canCreateTask = hasPermission("create_task");
  const canTickCheckbox = hasPermission("tick_checkbox");
  const canDeleteTask = hasPermission("delete_task");

  const [viewMode, setViewMode] = useState("board");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [onlyAssignedToMe, setOnlyAssignedToMe] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const filteredTasks = tasks.filter((task) => {
    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;
    const matchesMine = !onlyAssignedToMe || isTaskAssignedToCurrentUser(task);
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.project.toLowerCase().includes(query) ||
      task.tag.toLowerCase().includes(query);
    return matchesPriority && matchesMine && matchesQuery;
  });

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Shared Status & Authority Strip */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
        <span>
          Drag cards across Kanban columns or adjust sliders—every status update is
          saved in SQLite and visible to all members.
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400">
          {canTickCheckbox ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Authority enabled ({currentUser?.role}) to tick completion checkboxes
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" />
              Update progress on assigned tasks • Admin/Manager ticks final completion
            </>
          )}
        </span>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyAssignedToMe((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              onlyAssignedToMe
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Assigned to Me
          </button>

          {["All", "High", "Medium", "Low"].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setPriorityFilter(level)}
              className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                priorityFilter === level
                  ? "bg-slate-900 dark:bg-blue-600 text-white shadow-xs"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {level === "All" ? "All Priorities" : `${level} Priority`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "board"
                  ? "bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>

          <button
            type="button"
            disabled={!canCreateTask}
            onClick={() => setModalOpen(true)}
            title={
              canCreateTask
                ? "Add and assign a new task"
                : `Role "${currentUser?.role}" cannot create tasks`
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
              canCreateTask
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-600/20 hover:brightness-110 cursor-pointer"
                : "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            }`}
          >
            {canCreateTask ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
            Assign Task
          </button>
        </div>
      </div>

      {/* Kanban Board vs List View */}
      {viewMode === "board" ? (
        <KanbanBoard
          tasks={filteredTasks}
          teamMembers={teamMembers}
          isTaskAssignedToCurrentUser={isTaskAssignedToCurrentUser}
          canWorkOnTask={canWorkOnTask}
          canTickCheckbox={canTickCheckbox}
          canDeleteTask={canDeleteTask}
          onUpdateProgress={updateTaskProgress}
          onTickCheckbox={tickTaskCheckbox}
          onDeleteTask={deleteTask}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTasks.map((task) => {
              const isDone = task.status === "Done";
              const assignee = teamMembers.find((m) => m.id === task.assigneeId);
              const canWork = canWorkOnTask(task);
              const progress = task.progress ?? (isDone ? 100 : 0);
              const statusOptions = canTickCheckbox
                ? COLUMNS
                : WORK_STATUS_OPTIONS;

              return (
                <div
                  key={task.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      disabled={!canTickCheckbox}
                      onClick={() => tickTaskCheckbox(task.id)}
                      title={
                        canTickCheckbox
                          ? "Tick completion checkbox (Authority)"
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

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isDone
                            ? "line-through text-slate-400"
                            : "text-slate-900 dark:text-white"
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {task.project} • Assigned to {assignee?.name || "Unassigned"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {isDone && task.checkedBy
                          ? `Ticked by ${task.checkedBy} (${task.checkedByRole})`
                          : `Updated by ${task.lastUpdatedBy || "Team"} (${task.lastUpdatedRole || "Member"}) • ${formatTime(task.lastUpdatedAt)}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pl-8 lg:pl-0">
                    <div className="flex items-center gap-2 min-w-[140px]">
                      <input
                        type="range"
                        min={0}
                        max={canTickCheckbox ? 100 : 95}
                        step={5}
                        disabled={!canWork || isDone}
                        value={progress}
                        onChange={(e) =>
                          updateTaskProgress(task.id, {
                            progress: Number(e.target.value),
                          })
                        }
                        className="w-24 accent-blue-600 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <span className="text-xs font-semibold w-9 text-right">
                        {progress}%
                      </span>
                    </div>

                    <select
                      value={task.status}
                      disabled={!canWork || (isDone && !canTickCheckbox)}
                      onChange={(e) =>
                        updateTaskProgress(task.id, { status: e.target.value })
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium disabled:opacity-60"
                    >
                      {statusOptions.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                      {isDone && !canTickCheckbox && (
                        <option value="Done">Done</option>
                      )}
                    </select>

                    {canDeleteTask && (
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 transition-colors cursor-pointer"
                        aria-label="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {canCreateTask && (
        <QuickTaskModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          projects={projects}
          teamMembers={teamMembers}
          onSubmit={addTask}
        />
      )}
    </div>
  );
}

export default Tasks;
