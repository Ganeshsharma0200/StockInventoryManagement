"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-4xl font-semibold text-slate-950">We could not complete that request.</h1>
      <p className="mt-4 text-slate-600">Check your information and try again.</p>
      <button onClick={reset} className="mt-6 min-h-11 rounded-xl bg-blue-600 px-5 font-semibold text-white">Try again</button>
    </main>
  );
}
