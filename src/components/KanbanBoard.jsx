import { useState } from "react";
import TaskCard from "./TaskCard";

const COLUMNS = ["To Do", "In Progress", "Review", "Done"];

const COLUMN_ACCENT = {
  "To Do": "bg-slate-400",
  "In Progress": "bg-blue-500",
  Review: "bg-amber-500",
  Done: "bg-emerald-500",
};

function KanbanBoard({
  tasks,
  teamMembers,
  isTaskAssignedToCurrentUser,
  canWorkOnTask,
  canTickCheckbox,
  canDeleteTask,
  onUpdateProgress,
  onTickCheckbox,
  onDeleteTask,
}) {
  const [dragOverCol, setDragOverCol] = useState(null);
  const [draggingTaskId, setDraggingTaskId] = useState(null);

  const handleDragStart = (e, task) => {
    setDraggingTaskId(task.id);
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (e, targetColumn) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain") || draggingTaskId;
    setDragOverCol(null);
    setDraggingTaskId(null);

    if (!taskId) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetColumn) return;

    if (targetColumn === "Done") {
      if (canTickCheckbox) {
        await onTickCheckbox(taskId);
      } else if (canWorkOnTask(task)) {
        await onUpdateProgress(taskId, { status: "Review" });
      }
      return;
    }

    if (canWorkOnTask(task)) {
      await onUpdateProgress(taskId, { status: targetColumn });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {COLUMNS.map((column) => {
        const colTasks = tasks.filter((t) => t.status === column);
        const isHighlighted = dragOverCol === column;

        return (
          <div
            key={column}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(column);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => handleDrop(e, column)}
            className={`rounded-2xl border p-3.5 flex flex-col gap-3 min-h-[280px] transition-colors ${
              isHighlighted
                ? "border-blue-400 bg-blue-50/70 dark:bg-blue-950/30"
                : "border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60"
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${COLUMN_ACCENT[column]}`} />
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {column}
                </h3>
              </div>
              <span className="rounded-full bg-white dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300 shadow-2xs">
                {colTasks.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300/80 dark:border-slate-700/80 p-6 text-center text-xs text-slate-400">
                  Drop tasks here
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    assignee={teamMembers.find((m) => m.id === task.assigneeId)}
                    isMine={isTaskAssignedToCurrentUser(task)}
                    canWork={canWorkOnTask(task)}
                    canTickCheckbox={canTickCheckbox}
                    canDeleteTask={canDeleteTask}
                    onUpdateProgress={onUpdateProgress}
                    onTickCheckbox={onTickCheckbox}
                    onDeleteTask={onDeleteTask}
                    onDragStart={handleDragStart}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default KanbanBoard;
