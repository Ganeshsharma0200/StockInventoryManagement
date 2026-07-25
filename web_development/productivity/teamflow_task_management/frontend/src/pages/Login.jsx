import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormInput from "../components/FormInput.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { normalizeError } from "../utils/helpers";

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(values);
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-ink">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1fr_460px]">
        <section className="hidden rounded-md border border-line bg-white p-8 shadow-soft lg:block">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-blue-600 text-white">
              <LogIn className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-950">TeamFlow</h1>
              <p className="text-sm font-medium text-slate-500">Project delivery dashboard</p>
            </div>
          </div>
          <div className="mt-10 grid gap-4">
            {[
              ["Role-based access", "Admin, manager, and member workflows stay separate."],
              ["Deadline health", "Safe, risky, and overdue states surface quickly."],
              ["Task visibility", "Members see only the work assigned to them."],
            ].map(([title, copy]) => (
              <div key={title} className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <p className="font-semibold text-slate-950">{title}</p>
                <p className="mt-1 text-sm text-slate-500">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-line bg-white p-6 shadow-soft sm:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Welcome back</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">Sign in to TeamFlow</h2>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <ErrorMessage message={error} />
            <FormInput
              id="email"
              label="Email"
              type="email"
              value={values.email}
              onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
              placeholder="admin@teamflow.dev"
              required
            />
            <FormInput
              id="password"
              label="Password"
              type="password"
              value={values.password}
              onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
              placeholder="password123"
              minLength={6}
              required
            />
            <button
              type="submit"
              className="focus-ring flex w-full items-center justify-center rounded-md bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={submitting}
            >
              <LogIn className="mr-2 h-4 w-4" aria-hidden="true" />
              {submitting ? "Signing in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New here?{" "}
            <Link className="font-semibold text-blue-700 hover:text-blue-800" to="/register">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
