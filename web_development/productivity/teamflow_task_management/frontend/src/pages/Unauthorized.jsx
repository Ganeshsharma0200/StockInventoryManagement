import { ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

const Unauthorized = () => (
  <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-ink">
    <section className="w-full max-w-md rounded-md border border-line bg-white p-8 text-center shadow-soft">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-md bg-amber-50 text-amber-800">
        <ShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 text-2xl font-bold text-slate-950">Unauthorized</h1>
      <p className="mt-2 text-sm text-slate-500">Your role cannot open this page.</p>
      <Link
        to="/dashboard"
        className="focus-ring mt-6 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
      >
        Back to dashboard
      </Link>
    </section>
  </main>
);

export default Unauthorized;
