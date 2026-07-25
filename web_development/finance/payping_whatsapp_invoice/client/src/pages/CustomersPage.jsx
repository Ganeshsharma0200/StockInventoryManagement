import { Edit3, Plus, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { EmptyState } from "../components/EmptyState.jsx";

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  notes: ""
};

export function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadCustomers() {
    const { data } = await api.get("/customers");
    setCustomers(data.customers);
  }

  useEffect(() => {
    loadCustomers().catch((err) => setError(err.displayMessage));
  }, []);

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startEdit(customer) {
    setEditingId(customer._id);
    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
      notes: customer.notes || ""
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/customers/${editingId}`, form);
        setMessage("Customer updated");
      } else {
        await api.post("/customers", form);
        setMessage("Customer added");
      }
      setEditingId(null);
      setForm(emptyForm);
      await loadCustomers();
    } catch (err) {
      setError(err.displayMessage);
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(id) {
    if (!window.confirm("Delete this customer?")) return;
    setError("");
    try {
      await api.delete(`/customers/${id}`);
      await loadCustomers();
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Customers</span>
          <h1>Customer list</h1>
        </div>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {message ? <div className="alert success">{message}</div> : null}

      <div className="split-layout align-start">
        <section className="panel form-panel">
          <div className="panel-header">
            <h2>{editingId ? "Edit customer" : "Add customer"}</h2>
          </div>
          <form className="stack" onSubmit={handleSubmit}>
            <label>
              Customer name
              <input value={form.name} onChange={(event) => setField("name", event.target.value)} required />
            </label>
            <label>
              Phone number
              <input value={form.phone} onChange={(event) => setField("phone", event.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={(event) => setField("email", event.target.value)} />
            </label>
            <label>
              Address
              <textarea value={form.address} onChange={(event) => setField("address", event.target.value)} />
            </label>
            <label>
              Notes
              <textarea value={form.notes} onChange={(event) => setField("notes", event.target.value)} />
            </label>
            <div className="form-actions">
              {editingId ? (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              ) : null}
              <button className="button primary" disabled={saving}>
                <Plus size={17} />
                {saving ? "Saving..." : editingId ? "Save Customer" : "Add Customer"}
              </button>
            </div>
          </form>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Saved customers</h2>
          </div>
          {customers.length === 0 ? (
            <EmptyState title="No customers yet" />
          ) : (
            <div className="customer-list">
              {customers.map((customer) => (
                <article key={customer._id} className="customer-row">
                  <div className="avatar">
                    <UserRound size={18} />
                  </div>
                  <div>
                    <strong>{customer.name}</strong>
                    <span>{customer.phone}</span>
                    {customer.email ? <span>{customer.email}</span> : null}
                  </div>
                  <div className="row-actions">
                    <button className="icon-button" aria-label="Edit customer" onClick={() => startEdit(customer)}>
                      <Edit3 size={17} />
                    </button>
                    <button className="icon-button danger" aria-label="Delete customer" onClick={() => deleteCustomer(customer._id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
