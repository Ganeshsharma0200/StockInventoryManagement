import { LogOut, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { initials } from "../utils/helpers";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="focus-ring rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={onMenuClick}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-950">{user?.name}</p>
            <p className="text-xs font-medium capitalize text-slate-500">{user?.role}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-sm font-bold text-white">
            {initials(user?.name)}
          </span>
          <button
            type="button"
            className="focus-ring rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
            onClick={logout}
            aria-label="Logout"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
