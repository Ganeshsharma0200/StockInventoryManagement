import { Inbox, Plus } from "lucide-react";
import { Link } from "react-router-dom";

const EmptyState = ({ title, message, actionLabel, actionTo }) => (
  <div className="rounded-md border border-dashed border-slate-300 bg-white px-6 py-10 text-center shadow-sm">
    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-blue-50 text-blue-700">
      <Inbox className="h-6 w-6" aria-hidden="true" />
    </div>
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {message ? <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{message}</p> : null}
    {actionLabel && actionTo ? (
      <Link
        to={actionTo}
        className="focus-ring mt-5 inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
      >
        <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
        {actionLabel}
      </Link>
    ) : null}
  </div>
);

export default EmptyState;
