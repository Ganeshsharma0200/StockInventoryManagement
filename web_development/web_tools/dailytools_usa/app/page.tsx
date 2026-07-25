import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Timer, UserRoundX } from "lucide-react";
import { tools } from "@/data/tools";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Everyday Tools for American Life | DailyTools USA",
  description: "Fast, free calculators and quick tools for work, travel, money, food, weather, and daily life in the United States.",
  path: "/",
});

export default function Home() {
  return (
    <main>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <p className="font-medium text-blue-700">Fast, free tools for everyday American life.</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-normal text-slate-950 sm:text-6xl">Everyday answers, without the complicated math.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Free calculators and quick tools built for work, travel, money, food, weather, and daily life in the United States.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="#all-tools" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700">
                Explore All Tools <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/paycheck-calculator" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 px-5 font-semibold text-slate-800">
                Try the Paycheck Calculator
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
            <label className="text-sm font-medium text-slate-700" htmlFor="tool-search">What do you need help with?</label>
            <input id="tool-search" className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4" placeholder="Search tools" />
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              {["Calculate my paycheck", "Split a restaurant bill", "Track a package", "Estimate gas cost", "Check food storage time"].map((item) => (
                <span key={item} className="rounded-full bg-white px-3 py-2 text-slate-600 shadow-sm">{item}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="all-tools" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="text-3xl font-semibold text-slate-950">Popular tools</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.slug} href={`/${tool.slug}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-300">
                <div className="flex items-start justify-between gap-4">
                  <Icon className="h-6 w-6 text-blue-700" />
                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-700" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-950">{tool.shortTitle}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{tool.benefit}</p>
                <span className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{tool.category}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:px-6 md:grid-cols-4">
          {[
            { Icon: Timer, title: "Fast and easy", copy: "Most tools give a result in seconds." },
            { Icon: UserRoundX, title: "No account required", copy: "Use calculators without signing in." },
            { Icon: ShieldCheck, title: "Privacy-first design", copy: "Sensitive entries are not sent to analytics." },
            { Icon: Sparkles, title: "Designed for U.S. users", copy: "Dollars, miles, ZIP codes, and Fahrenheit by default." },
          ].map(({ Icon, title, copy }) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-5">
              <Icon className="h-6 w-6 text-blue-700" />
              <h2 className="mt-4 font-semibold text-slate-950">{title}</h2>
              <p className="mt-2 text-sm text-slate-600">{copy}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
