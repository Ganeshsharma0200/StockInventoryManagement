import { cx } from "../utils/helpers";

const priorityStyles = {
  High: "bg-rose-50 text-rose-700 ring-rose-200",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200",
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

const PriorityBadge = ({ value }) => (
  <span
    className={cx(
      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
      priorityStyles[value] || "bg-slate-100 text-slate-700 ring-slate-200"
    )}
  >
    {value}
  </span>
);

export default PriorityBadge;
