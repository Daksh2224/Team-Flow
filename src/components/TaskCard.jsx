import { Check, Clock, GripVertical, Lock, Trash2 } from "lucide-react";

const COLUMNS = ["To Do", "In Progress", "Review", "Done"];
const WORK_STATUS_OPTIONS = ["To Do", "In Progress", "Review"];

function formatTimestamp(ts) {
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

function TaskCard({
  task,
  assignee,
  isMine,
  canWork,
  canTickCheckbox,
  canDeleteTask,
  onUpdateProgress,
  onTickCheckbox,
  onDeleteTask,
  onDragStart,
}) {
  const isDone = task.status === "Done";
  const progress = task.progress ?? (isDone ? 100 : 0);
  const statusOptions = canTickCheckbox ? COLUMNS : WORK_STATUS_OPTIONS;

  return (
    <div
      draggable={canWork}
      onDragStart={(e) => canWork && onDragStart?.(e, task)}
      className={`group rounded-xl border bg-white dark:bg-slate-900 p-3.5 shadow-2xs hover:shadow-md transition-all duration-200 ${
        isMine
          ? "border-blue-300/80 dark:border-blue-500/40"
          : "border-slate-200/80 dark:border-slate-800"
      } ${canWork ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      {/* Top badges + Authority Checkbox */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {canWork && (
            <GripVertical className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
          )}
          <button
            type="button"
            disabled={!canTickCheckbox}
            onClick={() => onTickCheckbox(task.id)}
            title={
              canTickCheckbox
                ? isDone
                  ? "Uncheck & reopen task"
                  : "Tick completion checkbox (Authority)"
                : "Only Admin or Manager has authority to tick completion"
            }
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              canTickCheckbox ? "cursor-pointer" : "opacity-65 cursor-not-allowed"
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

          <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300 truncate">
            {task.tag}
          </span>

          {isMine && (
            <span className="rounded-md bg-blue-50 dark:bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400 shrink-0">
              Yours
            </span>
          )}
        </div>

        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            task.priority === "High"
              ? "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
              : task.priority === "Medium"
                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >
          {task.priority}
        </span>
      </div>

      <p
        className={`text-sm font-semibold leading-snug ${
          isDone
            ? "line-through text-slate-400"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {task.title}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
        {task.project}
      </p>

      {/* Progress Bar + Live Member Update Controls */}
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-500 dark:text-slate-400">Progress</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {progress}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isDone
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-blue-600 to-indigo-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {canWork && !isDone && (
          <div className="pt-1 flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={canTickCheckbox ? 100 : 95}
              step={5}
              value={progress}
              onChange={(e) =>
                onUpdateProgress(task.id, { progress: Number(e.target.value) })
              }
              className="w-full accent-blue-600 cursor-pointer h-1.5"
              aria-label="Update task progress"
            />
            <select
              value={task.status}
              onChange={(e) =>
                onUpdateProgress(task.id, { status: e.target.value })
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium cursor-pointer"
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Shared Who Updated / Who Ticked Audit Line */}
      <div className="mt-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 px-2.5 py-1.5 text-[10px] text-slate-500 dark:text-slate-400">
        {isDone && task.checkedBy ? (
          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
            ✓ Ticked by {task.checkedBy} ({task.checkedByRole})
          </span>
        ) : (
          <span>
            Updated by{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {task.lastUpdatedBy || "Team"}
            </strong>{" "}
            ({task.lastUpdatedRole || "Member"}) • {formatTimestamp(task.lastUpdatedAt)}
          </span>
        )}
      </div>

      {/* Footer: Assignee + Delete */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {assignee && (
            <div
              title={`Assigned to ${assignee.name}`}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${assignee.avatarColor} text-[10px] font-bold text-white`}
            >
              {assignee.initials}
            </div>
          )}
          <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
            {assignee?.name || "Unassigned"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
            <Clock className="w-3 h-3" />
            {task.dueDate}
          </span>
          {canDeleteTask && (
            <button
              type="button"
              onClick={() => onDeleteTask(task.id)}
              title="Delete task"
              className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskCard;
