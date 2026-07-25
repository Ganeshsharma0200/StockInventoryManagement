import { Download, Edit3, FilePlus2, MessageCircle, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { EmptyState } from "../components/EmptyState.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { currency, humanDate } from "../utils/format.js";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function loadInvoices(nextStatus = status) {
    const { data } = await api.get("/invoices", { params: nextStatus ? { status: nextStatus } : {} });
    setInvoices(data.invoices);
  }

  useEffect(() => {
    loadInvoices().catch((err) => setError(err.displayMessage));
  }, []);

  async function changeStatus(id, nextStatus) {
    setError("");
    try {
      await api.patch(`/invoices/${id}/status`, { status: nextStatus });
      await loadInvoices();
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function deleteInvoice(id) {
    if (!window.confirm("Delete this invoice?")) return;
    try {
      await api.delete(`/invoices/${id}`);
      await loadInvoices();
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function downloadPdf(invoice) {
    try {
      const { data } = await api.get(`/invoices/${invoice._id}/pdf`, { responseType: "blob" });
      downloadBlob(data, `${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function openWhatsApp(id) {
    try {
      const { data } = await api.get(`/invoices/${id}/whatsapp-message`);
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function filterInvoices(nextStatus) {
    setStatus(nextStatus);
    setError("");
    try {
      await loadInvoices(nextStatus);
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Invoices</span>
          <h1>Invoice tracker</h1>
        </div>
        <Link className="button primary" to="/app/invoices/new">
          <FilePlus2 size={18} />
          Create Invoice
        </Link>
      </div>

      {error ? <div className="alert error">{error}</div> : null}

      <div className="toolbar">
        {["", "pending", "paid", "overdue"].map((value) => (
          <button
            key={value || "all"}
            className={status === value ? "segment active" : "segment"}
            onClick={() => filterInvoices(value)}
          >
            {value || "all"}
          </button>
        ))}
      </div>

      <section className="panel">
        {invoices.length === 0 ? (
          <EmptyState title="No invoices found" action={<Link to="/app/invoices/new">Create invoice</Link>} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Due</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr key={invoice._id}>
                    <td>
                      <Link to={`/app/invoices/${invoice._id}`}>{invoice.invoiceNumber}</Link>
                    </td>
                    <td>{invoice.customerId?.name}</td>
                    <td>{humanDate(invoice.invoiceDate)}</td>
                    <td>{humanDate(invoice.dueDate)}</td>
                    <td>{currency.format(invoice.totalAmount)}</td>
                    <td>
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" aria-label="Download PDF" onClick={() => downloadPdf(invoice)}>
                          <Download size={16} />
                        </button>
                        <button className="icon-button" aria-label="Send WhatsApp reminder" onClick={() => openWhatsApp(invoice._id)}>
                          <MessageCircle size={16} />
                        </button>
                        <Link className="icon-link" aria-label="Edit invoice" to={`/app/invoices/${invoice._id}/edit`}>
                          <Edit3 size={16} />
                        </Link>
                        <select value={invoice.status} onChange={(event) => changeStatus(invoice._id, event.target.value)}>
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="overdue">Overdue</option>
                        </select>
                        <button className="icon-button danger" aria-label="Delete invoice" onClick={() => deleteInvoice(invoice._id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
