import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    businessName: ""
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await register(form);
      navigate("/app");
    } catch (err) {
      setError(err.displayMessage);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="auth-card wide" onSubmit={handleSubmit}>
        <span className="eyebrow">Start free</span>
        <h1>Create your PayPing account</h1>
        {error ? <div className="alert error">{error}</div> : null}
        <div className="form-grid two">
          <label>
            Name
            <input value={form.name} onChange={(event) => setField("name", event.target.value)} required />
          </label>
          <label>
            Phone number
            <input value={form.phone} onChange={(event) => setField("phone", event.target.value)} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setField("email", event.target.value)} required />
          </label>
          <label>
            Business name
            <input value={form.businessName} onChange={(event) => setField("businessName", event.target.value)} required />
          </label>
        </div>
        <label>
          Password
          <input
            type="password"
            minLength={6}
            value={form.password}
            onChange={(event) => setField("password", event.target.value)}
            required
          />
        </label>
        <button className="button primary full" disabled={saving}>
          {saving ? "Creating account..." : "Create Free Account"}
        </button>
        <p>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}
