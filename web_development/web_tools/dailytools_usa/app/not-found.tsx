import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-4xl font-semibold text-slate-950">Page not found</h1>
      <p className="mt-4 text-slate-600">We could not find that page. Try the homepage or choose a tool.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 font-semibold text-white">Go home</Link>
    </main>
  );
}
