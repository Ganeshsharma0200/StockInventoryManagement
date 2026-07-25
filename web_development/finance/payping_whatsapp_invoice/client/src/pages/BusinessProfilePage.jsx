import { Save, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const emptyProfile = {
  businessName: "",
  ownerName: "",
  email: "",
  phone: "",
  address: "",
  upiId: "",
  paymentLink: ""
};

export function BusinessProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(emptyProfile);
  const [logo, setLogo] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get("/business")
      .then(({ data }) => setProfile({ ...emptyProfile, ...(data.profile || {}) }))
      .catch((err) => setError(err.displayMessage));
  }, []);

  function setField(field, value) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.put("/business", profile);
      setProfile({ ...emptyProfile, ...data.profile });
      setMessage("Business profile saved");
    } catch (err) {
      setError(err.displayMessage);
    } finally {
      setSaving(false);
    }
  }

  async function uploadLogo(event) {
    event.preventDefault();
    if (!logo) return;

    const formData = new FormData();
    formData.append("logo", logo);
    setError("");
    setMessage("");
    try {
      const { data } = await api.post("/business/logo", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setProfile({ ...emptyProfile, ...data.profile });
      setMessage("Logo uploaded");
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Business</span>
          <h1>Business profile</h1>
        </div>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {message ? <div className="alert success">{message}</div> : null}

      <div className="split-layout align-start">
        <form className="panel stack" onSubmit={saveProfile}>
          <div className="form-grid two">
            <label>
              Business name
              <input value={profile.businessName || ""} onChange={(event) => setField("businessName", event.target.value)} required />
            </label>
            <label>
              Owner name
              <input value={profile.ownerName || ""} onChange={(event) => setField("ownerName", event.target.value)} />
            </label>
            <label>
              Email
              <input type="email" value={profile.email || ""} onChange={(event) => setField("email", event.target.value)} />
            </label>
            <label>
              Phone
              <input value={profile.phone || ""} onChange={(event) => setField("phone", event.target.value)} />
            </label>
            <label>
              UPI ID
              <input value={profile.upiId || ""} onChange={(event) => setField("upiId", event.target.value)} />
            </label>
            <label>
              Payment link
              <input value={profile.paymentLink || ""} onChange={(event) => setField("paymentLink", event.target.value)} />
            </label>
          </div>
          <label>
            Address
            <textarea value={profile.address || ""} onChange={(event) => setField("address", event.target.value)} />
          </label>
          <button className="button primary fit" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <section className="panel">
          <div className="panel-header">
            <h2>Logo</h2>
          </div>
          {profile.logoUrl ? (
            <img className="logo-preview" src={`${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${profile.logoUrl}`} alt="Business logo" />
          ) : (
            <div className="logo-placeholder">No logo</div>
          )}
          <form className="stack" onSubmit={uploadLogo}>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => setLogo(event.target.files?.[0] || null)} />
            <button className="button secondary fit" disabled={!logo || !["pro", "business"].includes(user?.plan)}>
              <Upload size={17} />
              Upload Logo
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
