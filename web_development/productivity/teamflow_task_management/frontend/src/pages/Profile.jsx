import { BadgeCheck, CalendarDays, Mail, Shield } from "lucide-react";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { formatDate, initials, isPrivileged } from "../utils/helpers";

const Profile = () => {
  const { user } = useAuth();
  const permissions = [
    "View dashboard",
    "View projects",
    "View assigned tasks",
    ...(isPrivileged(user?.role) ? ["Create projects", "Create and assign tasks"] : ["Update task status"]),
    ...(user?.role === "admin" ? ["Delete projects", "Manage user roles"] : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Profile</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-950">Account overview</h1>
      </div>

      <section className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-md border border-line bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-md bg-slate-900 text-xl font-bold text-white">
              {initials(user?.name)}
            </span>
            <div>
              <h2 className="text-xl font-bold text-slate-950">{user?.name}</h2>
              <div className="mt-2">
                <StatusBadge value={user?.role} />
              </div>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {user?.email}
            </p>
            <p className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {user?.role}
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden="true" />
              Joined {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>

        <div className="rounded-md border border-line bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Role permissions</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {permissions.map((permission) => (
              <div key={permission} className="flex items-center gap-3 rounded-md border border-slate-200 bg-slate-50 p-3">
                <BadgeCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                <span className="text-sm font-semibold text-slate-700">{permission}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;
