import { ReactNode } from "react";

export function StaticPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold text-slate-950">{title}</h1>
      <p className="mt-4 text-lg leading-8 text-slate-600">{intro}</p>
      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-sm">
        {children}
      </div>
    </main>
  );
}
