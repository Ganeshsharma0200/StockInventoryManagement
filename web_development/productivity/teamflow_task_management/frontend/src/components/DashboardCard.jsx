import { ArrowUpRight } from "lucide-react";

const DashboardCard = ({ title, value, icon: Icon, tone = "blue", caption }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-800",
    rose: "bg-rose-50 text-rose-700",
    violet: "bg-violet-50 text-violet-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-md border border-line bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value ?? 0}</p>
        </div>
        <span className={`flex h-11 w-11 items-center justify-center rounded-md ${tones[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {caption ? (
        <p className="mt-4 inline-flex items-center text-xs font-semibold text-slate-500">
          <ArrowUpRight className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
          {caption}
        </p>
      ) : null}
    </div>
  );
};

export default DashboardCard;
