import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage.jsx";
import FormInput from "../components/FormInput.jsx";
import SelectInput from "../components/SelectInput.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { ROLES } from "../utils/constants";
import { normalizeError } from "../utils/helpers";

const Register = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    role: "member",
    inviteCode: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await register(values);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(normalizeError(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 text-ink">
      <section className="w-full max-w-lg rounded-md border border-line bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-md bg-emerald-600 text-white">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Create account</p>
            <h1 className="text-2xl font-bold text-slate-950">Join TeamFlow</h1>
          </div>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <ErrorMessage message={error} />
          <FormInput
            id="name"
            label="Name"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            required
          />
          <FormInput
            id="email"
            label="Email"
            type="email"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            required
          />
          <FormInput
            id="password"
            label="Password"
            type="password"
            value={values.password}
            onChange={(event) => updateField("password", event.target.value)}
            minLength={8}
            pattern="^(?=.*[A-Za-z])(?=.*\d).+$"
            title="Use at least 8 characters with letters and numbers."
            required
          />
          <SelectInput
            id="role"
            label="Role"
            value={values.role}
            onChange={(event) => updateField("role", event.target.value)}
          >
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </SelectInput>
          {values.role !== "member" ? (
            <FormInput
              id="inviteCode"
              label={`${values.role} invite code`}
              value={values.inviteCode}
              onChange={(event) => updateField("inviteCode", event.target.value)}
              placeholder={`Enter ${values.role} invite code`}
              required
            />
          ) : (
            <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600">
              Member accounts can view assigned projects and update task status. Choose manager/admin to create projects and tasks.
            </div>
          )}
          <button
            type="submit"
            className="focus-ring flex w-full items-center justify-center rounded-md bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={submitting}
          >
            <UserPlus className="mr-2 h-4 w-4" aria-hidden="true" />
            {submitting ? "Creating..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link className="font-semibold text-blue-700 hover:text-blue-800" to="/login">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
