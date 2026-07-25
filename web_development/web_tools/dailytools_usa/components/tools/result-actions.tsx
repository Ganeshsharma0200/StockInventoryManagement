"use client";

import { Copy, RotateCcw, Share2 } from "lucide-react";

export function ResultActions({ text, onReset }: { text: string; onReset: () => void }) {
  async function copy() {
    await navigator.clipboard?.writeText(text);
  }

  async function share() {
    if (navigator.share) {
      await navigator.share({ title: "DailyTools USA result", text });
    } else {
      await copy();
    }
  }

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700">
        <Copy className="h-4 w-4" /> Copy
      </button>
      <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700">
        <Share2 className="h-4 w-4" /> Share
      </button>
      <button type="button" onClick={onReset} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-700">
        <RotateCcw className="h-4 w-4" /> Reset
      </button>
    </div>
  );
}
