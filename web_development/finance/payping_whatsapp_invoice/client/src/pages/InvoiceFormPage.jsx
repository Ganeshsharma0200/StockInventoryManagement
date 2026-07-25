import { Minus, Plus, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client.js";
import { currency, dateInput } from "../utils/format.js";

function defaultInvoiceNumber() {
  return `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateInput(date);
}

const blankItem = {
  name: "",
  description: "",
  quantity: 1,
  price: 0
};

export function InvoiceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editing = Boolean(id);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    customerId: "",
    invoiceNumber: defaultInvoiceNumber(),
    invoiceDate: dateInput(new Date()),
    dueDate: addDays(7),
    items: [{ ...blankItem }],
    discount: 0,
    tax: 0,
    paymentMethod: "UPI",
    notes: ""
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const totals = useMemo(() => {
    const subtotal = form.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0), 0);
    const discount = Number(form.discount || 0);
    const tax = Number(form.tax || 0);
    return {
      subtotal,
      total: Math.max(subtotal - discount + tax, 0)
    };
  }, [form]);

  useEffect(() => {
    async function load() {
      const { data } = await api.get("/customers");
      setCustomers(data.customers);

      if (id) {
        const invoiceRes = await api.get(`/invoices/${id}`);
        const invoice = invoiceRes.data.invoice;
        setForm({
          customerId: invoice.customerId?._id || invoice.customerId,
          invoiceNumber: invoice.invoiceNumber,
          invoiceDate: dateInput(invoice.invoiceDate),
          dueDate: dateInput(invoice.dueDate),
          items: invoice.items.map((item) => ({
            name: item.name,
            description: item.description || "",
            quantity: item.quantity,
            price: item.price
          })),
          discount: invoice.discount || 0,
          tax: invoice.tax || 0,
          paymentMethod: invoice.paymentMethod || "UPI",
          notes: invoice.notes || ""
        });
      }
    }

    load().catch((err) => setError(err.displayMessage));
  }, [id]);

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function setItem(index, field, value) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item))
    }));
  }

  function addItem() {
    setForm((current) => ({ ...current, items: [...current.items, { ...blankItem }] }));
  }

  function removeItem(index) {
    setForm((current) => ({ ...current, items: current.items.filter((_item, itemIndex) => itemIndex !== index) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        discount: Number(form.discount || 0),
        tax: Number(form.tax || 0),
        items: form.items.map((item) => ({
          ...item,
          quantity: Number(item.quantity || 0),
          price: Number(item.price || 0)
        }))
      };

      const { data } = editing ? await api.put(`/invoices/${id}`, payload) : await api.post("/invoices", payload);
      navigate(`/app/invoices/${data.invoice._id}`);
    } catch (err) {
      setError(err.displayMessage);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Invoices</span>
          <h1>{editing ? "Edit invoice" : "Create invoice"}</h1>
        </div>
        <Link className="button secondary" to="/app/invoices">
          Back to Invoices
        </Link>
      </div>

      {error ? <div className="alert error">{error}</div> : null}

      <form className="panel stack" onSubmit={handleSubmit}>
        <div className="form-grid four">
          <label>
            Customer
            <select value={form.customerId} onChange={(event) => setField("customerId", event.target.value)} required>
              <option value="">Select customer</option>
              {customers.map((customer) => (
                <option key={customer._id} value={customer._id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Invoice number
            <input value={form.invoiceNumber} onChange={(event) => setField("invoiceNumber", event.target.value)} required />
          </label>
          <label>
            Invoice date
            <input type="date" value={form.invoiceDate} onChange={(event) => setField("invoiceDate", event.target.value)} required />
          </label>
          <label>
            Due date
            <input type="date" value={form.dueDate} onChange={(event) => setField("dueDate", event.target.value)} required />
          </label>
        </div>

        <div className="line-items">
          <div className="line-item header">
            <span>Item/service</span>
            <span>Description</span>
            <span>Qty</span>
            <span>Price</span>
            <span />
          </div>
          {form.items.map((item, index) => (
            <div className="line-item" key={index}>
              <input value={item.name} onChange={(event) => setItem(index, "name", event.target.value)} required />
              <input value={item.description} onChange={(event) => setItem(index, "description", event.target.value)} />
              <input
                type="number"
                min="0"
                value={item.quantity}
                onChange={(event) => setItem(index, "quantity", event.target.value)}
                required
              />
              <input
                type="number"
                min="0"
                value={item.price}
                onChange={(event) => setItem(index, "price", event.target.value)}
                required
              />
              <button
                className="icon-button danger"
                type="button"
                aria-label="Remove item"
                onClick={() => removeItem(index)}
                disabled={form.items.length === 1}
              >
                <Minus size={16} />
              </button>
            </div>
          ))}
        </div>
        <button className="button secondary fit" type="button" onClick={addItem}>
          <Plus size={16} />
          Add Item
        </button>

        <div className="form-grid three">
          <label>
            Discount
            <input type="number" min="0" value={form.discount} onChange={(event) => setField("discount", event.target.value)} />
          </label>
          <label>
            Tax
            <input type="number" min="0" value={form.tax} onChange={(event) => setField("tax", event.target.value)} />
          </label>
          <label>
            Payment method
            <input value={form.paymentMethod} onChange={(event) => setField("paymentMethod", event.target.value)} />
          </label>
        </div>

        <label>
          Notes/terms
          <textarea value={form.notes} onChange={(event) => setField("notes", event.target.value)} />
        </label>

        <div className="invoice-total-strip">
          <span>Subtotal: {currency.format(totals.subtotal)}</span>
          <strong>Total: {currency.format(totals.total)}</strong>
        </div>

        <div className="form-actions">
          <button className="button primary" disabled={saving}>
            <Save size={17} />
            {saving ? "Saving..." : editing ? "Save Invoice" : "Create Invoice"}
          </button>
        </div>
      </form>
    </div>
  );
}
