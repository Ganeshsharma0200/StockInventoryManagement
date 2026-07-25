import { RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { StatCard } from "../components/StatCard.jsx";
import { currency, humanDate } from "../utils/format.js";

export function AdminPage() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const [usersRes, statsRes] = await Promise.all([api.get("/admin/users"), api.get("/admin/stats")]);
    setUsers(usersRes.data.users);
    setStats(statsRes.data.stats);
  }

  useEffect(() => {
    load().catch((err) => setError(err.displayMessage));
  }, []);

  async function patchUser(id, payload) {
    setError("");
    setMessage("");
    try {
      await api.patch(`/admin/users/${id}/plan`, payload);
      setMessage("User updated");
      await load();
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>User and plan management</h1>
        </div>
        <button className="button secondary" onClick={() => load()}>
          <RefreshCcw size={17} />
          Refresh
        </button>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {message ? <div className="alert success">{message}</div> : null}

      {stats ? (
        <div className="stat-grid four">
          <StatCard label="Users" value={stats.users} />
          <StatCard label="Invoices" value={stats.invoices} />
          <StatCard label="Paid invoices" value={stats.paidInvoices} />
          <StatCard label="Revenue tracked" value={currency.format(stats.revenueTracked)} />
        </div>
      ) : null}

      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Plan</th>
                <th>Invoices</th>
                <th>Customers</th>
                <th>Created</th>
                <th>Disabled</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                    <span className="subtle-block">{user.email}</span>
                  </td>
                  <td>{user.phone}</td>
                  <td>
                    <select value={user.plan} onChange={(event) => patchUser(user.id, { plan: event.target.value })}>
                      <option value="free">Free</option>
                      <option value="starter">Starter</option>
                      <option value="pro">Pro</option>
                      <option value="business">Business</option>
                    </select>
                  </td>
                  <td>{user.invoicesCount}</td>
                  <td>{user.customersCount}</td>
                  <td>{humanDate(user.createdAt)}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={user.disabled}
                      onChange={(event) => patchUser(user.id, { disabled: event.target.checked })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
