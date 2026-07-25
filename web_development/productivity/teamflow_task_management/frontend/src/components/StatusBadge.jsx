import { cx } from "../utils/helpers";

const statusStyles = {
  Todo: "bg-slate-100 text-slate-700 ring-slate-200",
  "In Progress": "bg-blue-50 text-blue-700 ring-blue-200",
  Done: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Planned: "bg-slate-100 text-slate-700 ring-slate-200",
  Active: "bg-blue-50 text-blue-700 ring-blue-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "On Hold": "bg-amber-50 text-amber-800 ring-amber-200",
  Safe: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Risky: "bg-amber-50 text-amber-800 ring-amber-200",
  Overdue: "bg-rose-50 text-rose-700 ring-rose-200",
  admin: "bg-violet-50 text-violet-700 ring-violet-200",
  manager: "bg-blue-50 text-blue-700 ring-blue-200",
  member: "bg-slate-100 text-slate-700 ring-slate-200",
};

const StatusBadge = ({ value }) => (
  <span
    className={cx(
      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
      statusStyles[value] || "bg-slate-100 text-slate-700 ring-slate-200"
    )}
  >
    {value}
  </span>
);

export default StatusBadge;
