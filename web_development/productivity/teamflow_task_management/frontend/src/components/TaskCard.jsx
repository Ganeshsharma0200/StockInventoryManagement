import { CalendarClock, Edit, FolderKanban, Trash2, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { TASK_STATUSES } from "../utils/constants";
import { formatDate } from "../utils/helpers";
import PriorityBadge from "./PriorityBadge.jsx";
import StatusBadge from "./StatusBadge.jsx";

const TaskCard = ({ task, canManage, onDelete, onStatusChange, statusBusy }) => (
  <article className="rounded-md border border-line bg-white p-4 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge value={task.status} />
          <PriorityBadge value={task.priority} />
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
            {task.effort}
          </span>
        </div>
        <h3 className="mt-3 text-base font-bold text-slate-950">{task.title}</h3>
      </div>
      {canManage ? (
        <div className="flex shrink-0 items-center gap-1">
          <Link
            to={`/tasks/${task._id}/edit`}
            className="focus-ring rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-700"
            aria-label="Edit task"
          >
            <Edit className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="focus-ring rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{task.description}</p>
    <div className="mt-4 grid gap-3 text-sm text-slate-500 sm:grid-cols-2">
      <span className="flex items-center gap-2">
        <FolderKanban className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {task.project?.title || "No project"}
      </span>
      <span className="flex items-center gap-2">
        <UserRound className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {task.assignedTo?.name || "Unassigned"}
      </span>
      <span className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-slate-400" aria-hidden="true" />
        {formatDate(task.dueDate)}
      </span>
      <select
        className="focus-ring rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
        value={task.status}
        onChange={(event) => onStatusChange(task._id, event.target.value)}
        disabled={statusBusy === task._id}
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
    </div>
  </article>
);

export default TaskCard;
