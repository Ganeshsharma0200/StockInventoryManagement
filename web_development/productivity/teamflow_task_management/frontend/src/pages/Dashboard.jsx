import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  Gauge,
  ServerCog,
  ShieldCheck,
  TimerReset,
} from "lucide-react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/axios";
import DashboardCard from "../components/DashboardCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Loader from "../components/Loader.jsx";
import PriorityBadge from "../components/PriorityBadge.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CHART_COLORS } from "../utils/constants";
import { formatDate, greetingForNow, normalizeError } from "../utils/helpers";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsResponse, recentResponse] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/dashboard/recent"),
        ]);
        setStats(statsResponse.data.data);
        setRecent(recentResponse.data.data);
      } catch (requestError) {
        setError(normalizeError(requestError));
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const firstName = user?.name?.split(" ")[0] || "there";
  const cards = stats?.cards || {};
  const statusData = stats?.taskStatusSummary || [];
  const priorityData = stats?.prioritySummary || [];
  const todayTasks = useMemo(
    () =>
      (recent?.recentTasks || []).filter((task) => {
        const due = new Date(task.dueDate).toDateString();
        return due === new Date().toDateString();
      }),
    [recent]
  );

  if (loading) {
    return <Loader label="Loading dashboard" />;
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-line bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
            {greetingForNow()}, {firstName}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Dashboard</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Track delivery health, upcoming pressure, and team movement from one focused workspace.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[520px]">
            {[
              [ShieldCheck, "Secure session", "HttpOnly"],
              [Gauge, "Workload", `${cards.pendingTasks || 0} pending`],
              [ServerCog, "API", "Synced"],
            ].map(([Icon, label, value]) => (
              <div key={label} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-slate-500">
                  <Icon className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide">{label}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-slate-950">{value}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 inline-flex rounded-md border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
          Role: <span className="capitalize text-slate-950">{user?.role}</span>
        </div>
      </div>

      <ErrorMessage message={error} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <DashboardCard title="Total Projects" value={cards.totalProjects} icon={FolderKanban} tone="blue" />
        <DashboardCard title="Active Projects" value={cards.activeProjects} icon={TimerReset} tone="violet" />
        <DashboardCard title="Total Tasks" value={cards.totalTasks} icon={ClipboardList} tone="slate" />
        <DashboardCard title="Completed" value={cards.completedTasks} icon={CheckCircle2} tone="green" />
        <DashboardCard title="Pending" value={cards.pendingTasks} icon={CalendarClock} tone="amber" />
        <DashboardCard title="Overdue" value={cards.overdueTasks} icon={AlertCircle} tone="rose" />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-md border border-line bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Task status summary</h2>
          <div className="mt-5 h-72">
            {statusData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3}>
                    {statusData.map((entry, index) => (
                      <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No task data" message="Create tasks to populate this summary." />
            )}
          </div>
        </div>

        <div className="rounded-md border border-line bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Priority summary</h2>
          <div className="mt-5 h-72">
            {priorityData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No priority data" message="Task priorities will appear here." />
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-md border border-line bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-950">Recent tasks</h2>
            <span className="text-sm font-semibold text-slate-500">{recent?.recentTasks?.length || 0} shown</span>
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {recent?.recentTasks?.length ? (
              recent.recentTasks.map((task) => (
                <div key={task._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-950">{task.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{task.project?.title}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={task.status} />
                    <PriorityBadge value={task.priority} />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState title="No recent tasks" message="Assigned tasks will appear here." />
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-md border border-line bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">Upcoming deadlines</h2>
            <div className="mt-5 space-y-3">
              {stats?.upcomingDeadlines?.length ? (
                stats.upcomingDeadlines.map((task) => (
                  <div key={task._id} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                    <p className="font-semibold text-slate-950">{task.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(task.dueDate)}</p>
                  </div>
                ))
              ) : (
                <EmptyState title="No upcoming deadlines" message="Clear schedule for now." />
              )}
            </div>
          </div>

          <div className="rounded-md border border-line bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">My tasks today</h2>
            <div className="mt-5 space-y-3">
              {todayTasks.length ? (
                todayTasks.map((task) => (
                  <div key={task._id} className="flex items-center justify-between gap-3 rounded-md bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-800">{task.title}</p>
                    <StatusBadge value={task.status} />
                  </div>
                ))
              ) : (
                <p className="rounded-md bg-slate-50 p-3 text-sm font-medium text-slate-500">No tasks due today.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
