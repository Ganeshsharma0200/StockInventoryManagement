import {
  BarChart3,
  Building2,
  CreditCard,
  FileText,
  Home,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  Shield,
  Users,
  X
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { planName } from "../utils/format.js";

export function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const nav = [
    ["Dashboard", "/app", Home],
    ["Customers", "/app/customers", Users],
    ["Invoices", "/app/invoices", ReceiptText],
    ["Reports", "/app/reports", BarChart3],
    ["Business", "/app/business", Building2],
    ["Billing", "/app/billing", CreditCard],
    ["Settings", "/app/settings", Settings]
  ];

  if (user?.role === "admin") {
    nav.push(["Admin", "/app/admin", Shield]);
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <div className="app-shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <Link className="brand-mark dashboard-brand" to="/app">
          <FileText size={22} />
          <span>PayPing</span>
        </Link>
        <nav className="side-nav">
          {nav.map(([label, to, Icon]) => (
            <NavLink key={to} end={to === "/app"} to={to} onClick={() => setOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="app-main">
        <header className="app-topbar">
          <button className="icon-button sidebar-toggle" onClick={() => setOpen((value) => !value)} aria-label="Toggle sidebar">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div>
            <strong>{user?.businessName || "PayPing Workspace"}</strong>
            <span>{planName(user?.plan)} plan</span>
          </div>
          <button className="ghost-button" onClick={handleLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </header>
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
