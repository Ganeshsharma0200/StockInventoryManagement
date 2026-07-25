import { useState } from "react";
import { LockKeyhole, LogIn, UserPlus, Waves } from "lucide-react";
import { apiRequest, setSession } from "../api.js";

const languageOptions = [
  { code: "hi", label: "Hindi" },
  { code: "en", label: "English" },
];

export function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState("register");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    speakingLanguage: "hi",
    listeningLanguage: "en",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? form
          : {
              email: form.email,
              password: form.password,
            };
      const data = await apiRequest(path, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setSession(data.token, data.user);
      onAuthenticated(data.user, data.needsVoiceOnboarding);
    } catch (authError) {
      setError(authError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-hero">
        <div className="logo-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Waves size={28} />
          </div>
          <div>
            <p className="eyebrow">Voice Bridge Meet</p>
            <h1>Meet in your language. Keep your own voice.</h1>
          </div>
        </div>
        <div className="auth-feature-grid">
          <span>1-on-1 secure rooms</span>
          <span>Voice profile onboarding</span>
          <span>Translation pipeline ready</span>
          <span>Free local AI path</span>
        </div>
      </section>

      <form className="auth-card" onSubmit={submit}>
        <div className="auth-tabs" role="tablist" aria-label="Authentication">
          <button
            className={mode === "register" ? "selected" : ""}
            type="button"
            onClick={() => setMode("register")}
          >
            <UserPlus size={17} />
            Register
          </button>
          <button className={mode === "login" ? "selected" : ""} type="button" onClick={() => setMode("login")}>
            <LogIn size={17} />
            Login
          </button>
        </div>

        {mode === "register" && (
          <label>
            <span>Full name</span>
            <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Rahul Sharma" />
          </label>
        )}

        <label>
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
          />
        </label>

        <label>
          <span>Password</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) => update("password", event.target.value)}
            placeholder="Minimum 6 characters"
          />
        </label>

        {mode === "register" && (
          <div className="language-row">
            <label>
              <span>I speak</span>
              <select value={form.speakingLanguage} onChange={(event) => update("speakingLanguage", event.target.value)}>
                {languageOptions.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>I listen in</span>
              <select value={form.listeningLanguage} onChange={(event) => update("listeningLanguage", event.target.value)}>
                {languageOptions.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <button className="primary-action" type="submit" disabled={loading}>
          <LockKeyhole size={19} />
          {loading ? "Please wait" : mode === "register" ? "Create account" : "Login"}
        </button>
      </form>
    </main>
  );
}
