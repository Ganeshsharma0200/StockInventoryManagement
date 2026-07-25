import { FileText, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

export function PublicLayout() {
  const [open, setOpen] = useState(false);

  const links = [
    ["Features", "/features"],
    ["Pricing", "/pricing"],
    ["Contact", "/contact"]
  ];

  return (
    <div className="site-shell">
      <header className="public-header">
        <Link className="brand-mark" to="/" aria-label="PayPing home">
          <FileText size={22} />
          <span>PayPing</span>
        </Link>
        <nav className={open ? "public-nav open" : "public-nav"}>
          {links.map(([label, to]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/login" onClick={() => setOpen(false)}>
            Login
          </NavLink>
          <Link className="button small primary" to="/register" onClick={() => setOpen(false)}>
            Start Free
          </Link>
        </nav>
        <button className="icon-button mobile-menu" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="public-footer">
        <span>PayPing</span>
        <span>Invoice banao, WhatsApp reminder bhejo, payment track karo.</span>
      </footer>
    </div>
  );
}
