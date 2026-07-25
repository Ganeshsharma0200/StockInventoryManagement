import Link from "next/link";
import { Menu, Search } from "lucide-react";
import { tools } from "@/data/tools";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-slate-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">DT</span>
          <span>DailyTools USA</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <div className="group relative">
            <button className="rounded-lg px-2 py-2 hover:text-blue-700">Tools</button>
            <div className="invisible absolute right-0 top-full w-80 rounded-2xl border border-slate-200 bg-white p-3 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
              {tools.map((tool) => (
                <Link key={tool.slug} href={`/${tool.slug}`} className="block rounded-xl px-3 py-2 hover:bg-slate-50">
                  <span className="block font-semibold text-slate-900">{tool.shortTitle}</span>
                  <span className="text-xs text-slate-500">{tool.category}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/#all-tools" className="hover:text-blue-700">All Tools</Link>
          <Link href="/about" className="hover:text-blue-700">About</Link>
          <Search aria-hidden className="h-4 w-4 text-slate-500" />
        </nav>
        <details className="relative md:hidden">
          <summary className="flex h-11 w-11 list-none items-center justify-center rounded-xl border border-slate-200">
            <Menu aria-label="Open menu" className="h-5 w-5" />
          </summary>
          <nav className="absolute right-0 mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
            <Link href="/" className="block rounded-xl px-3 py-2 font-medium">Home</Link>
            {tools.map((tool) => (
              <Link key={tool.slug} href={`/${tool.slug}`} className="block rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                {tool.shortTitle}
              </Link>
            ))}
            <Link href="/about" className="block rounded-xl px-3 py-2 text-sm text-slate-700">About</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
