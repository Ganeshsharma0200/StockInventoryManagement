import Link from "next/link";
import { ReactNode } from "react";
import { toolMap, type Tool } from "@/data/tools";
import { AdPlaceholder } from "@/components/ads/ad-placeholder";

export function ToolShell({ tool, children }: { tool: Tool; children: ReactNode }) {
  const Icon = tool.icon;
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-700">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/#all-tools" className="hover:text-blue-700">Tools</Link>
        <span className="mx-2">/</span>
        <span>{tool.shortTitle}</span>
      </nav>
      <section className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
            <Icon className="h-4 w-4" aria-hidden />
            {tool.category}
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">{tool.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">{tool.description}</p>
          <p className="mt-3 text-sm text-slate-500">Last reviewed: {tool.lastReviewed}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">{children}</div>
      </section>
      <section className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="space-y-8">
          <InfoBlock title="How it works" items={tool.howItWorks} />
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-semibold text-slate-950">Example</h2>
            <p className="mt-3 text-slate-600">{tool.example}</p>
          </section>
          <InfoBlock title="Important notes" items={tool.notes} />
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-2xl font-semibold text-slate-950">Frequently asked questions</h2>
            <div className="mt-4 divide-y divide-slate-200">
              {tool.faqs.map((faq) => (
                <details key={faq.question} className="py-4">
                  <summary className="cursor-pointer font-medium text-slate-900">{faq.question}</summary>
                  <p className="mt-2 text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-slate-950">Related tools</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {tool.related.map((slug) => {
                const related = toolMap[slug];
                return (
                  <Link key={slug} href={`/${slug}`} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-blue-300">
                    <span className="font-semibold text-slate-950">{related.shortTitle}</span>
                    <span className="mt-1 block text-sm text-slate-600">{related.benefit}</span>
                  </Link>
                );
              })}
            </div>
          </section>
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
            Results are estimates for general information only. They are not professional, legal, financial, medical, food-safety, weather, or technical advice.
          </section>
        </article>
        <aside className="space-y-6">
          <AdPlaceholder slot="tool-sidebar" />
          <AdPlaceholder slot="tool-result-bottom" />
        </aside>
      </section>
    </main>
  );
}

function InfoBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-2xl font-semibold text-slate-950">{title}</h2>
      <ul className="mt-4 space-y-3 text-slate-600">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
