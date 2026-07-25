import { ShieldCheck } from "lucide-react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { planName } from "../utils/format.js";

export function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Account</h1>
        </div>
      </div>
      <section className="panel account-panel">
        <div className="avatar large">
          <ShieldCheck size={26} />
        </div>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
        </div>
        <dl>
          <div>
            <dt>Phone</dt>
            <dd>{user?.phone}</dd>
          </div>
          <div>
            <dt>Business</dt>
            <dd>{user?.businessName}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{user?.role}</dd>
          </div>
          <div>
            <dt>Plan</dt>
            <dd>{planName(user?.plan)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
