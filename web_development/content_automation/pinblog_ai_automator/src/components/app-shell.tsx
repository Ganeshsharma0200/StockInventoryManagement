"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  CalendarClock,
  CheckSquare,
  FileText,
  Image,
  LayoutDashboard,
  LinkIcon,
  ListChecks,
  Pin,
  Settings,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects/new", label: "Create Project", icon: FileText },
  { href: "/automation", label: "Automation", icon: CalendarClock },
  { href: "/integrations/gemini", label: "Gemini", icon: Bot },
  { href: "/integrations/blogger", label: "Blogger", icon: LinkIcon },
  { href: "/integrations/pinterest", label: "Pinterest", icon: Pin },
  { href: "/editor", label: "Blog Editor", icon: FileText },
  { href: "/seo", label: "SEO Checklist", icon: ListChecks },
  { href: "/images", label: "Images", icon: Image },
  { href: "/pins", label: "Pins", icon: Pin },
  { href: "/logs", label: "Publishing Logs", icon: Activity },
  { href: "/ads-readiness", label: "Ads Readiness", icon: CheckSquare },
  { href: "/analytics", label: "Analytics", icon: ListChecks },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin", icon: ShieldCheck }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <div className="border-b border-slate-100 p-5">
          <Link href="/dashboard" className="text-lg font-semibold text-slate-950">
            PinBlog AI
          </Link>
          <p className="mt-1 text-xs text-slate-500">Blogger + Pinterest automation</p>
        </div>
        <nav className="space-y-1 p-3">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100",
                  active && "bg-blue-50 text-blue-700"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Daily automation</p>
              <h1 className="text-lg font-semibold text-slate-950">9:00 AM IST Blogger to Pinterest workflow</h1>
            </div>
            <Link href="/projects/new" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
              New project
            </Link>
          </div>
        </header>
        <main className="p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
