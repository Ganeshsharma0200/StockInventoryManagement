export function AdPlaceholder({ slot }: { slot: string }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") {
    return <div className="min-h-24 rounded-2xl border border-dashed border-slate-200 bg-slate-50" aria-label={`Advertisement slot ${slot}`} />;
  }
  return <div className="min-h-24 rounded-2xl border border-slate-200 bg-white" data-ad-slot={slot} />;
}
