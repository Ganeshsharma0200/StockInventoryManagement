'use client';

import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { BarChart3, CreditCard, Settings, TrendingUp, Zap, Menu, Bell, Home, X } from "lucide-react";
import { useState } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-950 to-slate-900">
      {/* Sidebar - Hidden on mobile, visible on desktop */}
      <div className="hidden lg:fixed lg:left-0 lg:top-0 lg:h-screen lg:w-64 lg:bg-slate-900/80 lg:backdrop-blur-xl lg:border-r lg:border-white/10 lg:p-6 lg:flex lg:flex-col lg:shadow-xl">
        {/* Logo */}
        <div className="mb-8">
          <Link href="/dashboard" className="flex items-center gap-3 font-bold text-xl group">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg group-hover:shadow-lg group-hover:shadow-purple-500/50 transition-all duration-300">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-white">Finance</span>
              <span className="text-xs text-purple-400 font-semibold">AI Platform</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 flex-1">
          <NavLink href="/dashboard" icon={<Home />} label="Dashboard" />
          <NavLink href="/dashboard/accounts" icon={<CreditCard />} label="Accounts" />
          <NavLink href="/dashboard/transactions" icon={<TrendingUp />} label="Transactions" />
          <NavLink href="/dashboard/budgets" icon={<BarChart3 />} label="Budgets" />
          <NavLink href="/dashboard/receipts" icon={<Zap />} label="Scan Receipt" />
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-white/10 pt-6 space-y-4">
          <NavLink href="/settings" icon={<Settings />} label="Settings" />
          <div className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 border border-blue-500/30 rounded-lg p-4 text-sm">
            <p className="text-white font-semibold mb-2">💡 Pro Tip</p>
            <p className="text-slate-300 text-xs">Use AI Receipt Scanner to auto-fill transactions</p>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 lg:hidden z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={`fixed left-0 top-0 h-screen w-64 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col shadow-xl transform transition-transform duration-300 z-40 lg:hidden ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Close Button */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Logo */}
        <div className="mb-8 mt-8">
          <Link href="/dashboard" className="flex items-center gap-3 font-bold text-xl group">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-white">Finance</span>
              <span className="text-xs text-purple-400 font-semibold">AI Platform</span>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="space-y-2 flex-1" onClick={() => setSidebarOpen(false)}>
          <NavLink href="/dashboard" icon={<Home />} label="Dashboard" />
          <NavLink href="/dashboard/accounts" icon={<CreditCard />} label="Accounts" />
          <NavLink href="/dashboard/transactions" icon={<TrendingUp />} label="Transactions" />
          <NavLink href="/dashboard/budgets" icon={<BarChart3 />} label="Budgets" />
          <NavLink href="/dashboard/receipts" icon={<Zap />} label="Scan Receipt" />
        </nav>

        {/* Bottom Section */}
        <div className="border-t border-white/10 pt-6 space-y-4">
          <NavLink href="/settings" icon={<Settings />} label="Settings" />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <div className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-4 lg:px-8 py-4 flex justify-between items-center shadow-lg">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg lg:text-2xl font-bold text-white truncate">Welcome Back</h1>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            <button className="relative p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300">
              <Bell className="w-5 lg:w-6 h-5 lg:h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="hidden lg:block h-8 w-px bg-white/10" />
            <UserButton />
          </div>
        </div>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

function NavLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-300 group relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="relative w-5 h-5 flex items-center justify-center">{icon}</div>
      <span className="relative text-sm font-medium">{label}</span>
    </Link>
  );
}
