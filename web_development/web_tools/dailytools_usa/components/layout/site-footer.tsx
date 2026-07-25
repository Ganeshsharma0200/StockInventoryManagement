import Link from "next/link";
import { tools } from "@/data/tools";

const groups = ["Money and Work", "Travel and Time", "Home and Food", "Weather and Internet"] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-5">
        <div>
          <div className="font-semibold text-slate-950">DailyTools USA</div>
          <p className="mt-3 text-sm text-slate-600">Fast, free tools for everyday American life.</p>
        </div>
        {groups.map((group) => (
          <div key={group}>
            <h2 className="text-sm font-semibold text-slate-950">{group}</h2>
            <div className="mt-3 space-y-2">
              {tools.filter((tool) => tool.category === group).map((tool) => (
                <Link key={tool.slug} href={`/${tool.slug}`} className="block text-sm text-slate-600 hover:text-blue-700">
                  {tool.shortTitle}
                </Link>
              ))}
            </div>
          </div>
        ))}
        <div>
          <h2 className="text-sm font-semibold text-slate-950">Legal</h2>
          <div className="mt-3 space-y-2">
            <Link href="/privacy-policy" className="block text-sm text-slate-600">Privacy Policy</Link>
            <Link href="/terms" className="block text-sm text-slate-600">Terms</Link>
            <Link href="/disclaimer" className="block text-sm text-slate-600">Disclaimer</Link>
            <Link href="/contact" className="block text-sm text-slate-600">Contact</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200 px-4 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} DailyTools USA. All rights reserved. Results are estimates and should not replace professional advice.
      </div>
    </footer>
  );
}
