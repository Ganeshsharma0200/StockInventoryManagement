import {
  BarChart3,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  PlusCircle,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { isPrivileged } from "../utils/helpers";

const baseLinks = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Projects", to: "/projects", icon: FolderKanban },
  { label: "Tasks", to: "/tasks", icon: ClipboardList },
  { label: "Profile", to: "/profile", icon: UserCircle },
];

const Sidebar = ({ open, onClose }) => {
  const { user } = useAuth();

  const links = [
    ...baseLinks,
    ...(user?.role === "admin" ? [{ label: "Users", to: "/users", icon: Users }] : []),
  ];

  const quickLinks = [
    ...(isPrivileged(user?.role)
      ? [
          { label: "New Project", to: "/projects/create" },
          { label: "New Task", to: "/tasks/create" },
        ]
      : []),
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-950/40 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-line bg-white px-4 py-4 shadow-soft transition-transform lg:static lg:z-auto lg:w-72 lg:translate-x-0 lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-2">
          <NavLink to="/dashboard" className="flex items-center gap-3" onClick={onClose}>
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-600 text-white">
              <BarChart3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-lg font-bold text-slate-950">TeamFlow</p>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {user?.role || "member"}
              </p>
            </div>
          </NavLink>
          <button
            type="button"
            className="focus-ring rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-7 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) =>
                `focus-ring flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`
              }
            >
              <link.icon className="h-5 w-5" aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {quickLinks.length ? (
          <div className="mt-8 rounded-md border border-line bg-slate-50 p-3">
            <p className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Create</p>
            <div className="mt-2 space-y-1">
              {quickLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className="focus-ring flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
                >
                  <PlusCircle className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        ) : null}
      </aside>
    </>
  );
};

export default Sidebar;
