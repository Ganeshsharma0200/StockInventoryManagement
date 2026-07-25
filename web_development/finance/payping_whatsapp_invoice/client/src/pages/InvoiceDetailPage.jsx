import { Download, Edit3, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client.js";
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

export function InvoiceDetailPage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadInvoice() {
    const { data } = await api.get(`/invoices/${id}`);
    setInvoice(data.invoice);
  }

  useEffect(() => {
    loadInvoice().catch((err) => setError(err.displayMessage));
  }, [id]);

  async function setStatus(status) {
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch(`/invoices/${id}/status`, { status });
      setInvoice(data.invoice);
      setMessage("Invoice status updated");
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function downloadPdf() {
    try {
      const { data } = await api.get(`/invoices/${id}/pdf`, { responseType: "blob" });
      downloadBlob(data, `${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  async function openWhatsApp(type = "friendly") {
    try {
      const { data } = await api.get(`/invoices/${id}/whatsapp-message`, { params: { type } });
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  if (error) return <div className="alert error">{error}</div>;
  if (!invoice) return <div className="page-loader">Loading invoice...</div>;

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Invoice</span>
          <h1>{invoice.invoiceNumber}</h1>
        </div>
        <div className="button-row">
          <Link className="button secondary" to={`/app/invoices/${id}/edit`}>
            <Edit3 size={17} />
            Edit
          </Link>
          <button className="button secondary" onClick={downloadPdf}>
            <Download size={17} />
            PDF
          </button>
          <button className="button primary" onClick={() => openWhatsApp(invoice.status === "overdue" ? "overdue" : "friendly")}>
            <MessageCircle size={17} />
            WhatsApp
          </button>
        </div>
      </div>

      {message ? <div className="alert success">{message}</div> : null}

      <section className="panel invoice-detail">
        <div className="invoice-meta">
          <div>
            <span>Customer</span>
            <strong>{invoice.customerId?.name}</strong>
            <small>{invoice.customerId?.phone}</small>
          </div>
          <div>
            <span>Invoice date</span>
            <strong>{humanDate(invoice.invoiceDate)}</strong>
          </div>
          <div>
            <span>Due date</span>
            <strong>{humanDate(invoice.dueDate)}</strong>
          </div>
          <div>
            <span>Status</span>
            <StatusBadge status={invoice.status} />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={`${item.name}-${index}`}>
                  <td>{item.name}</td>
                  <td>{item.description || "-"}</td>
                  <td>{item.quantity}</td>
                  <td>{currency.format(item.price)}</td>
                  <td>{currency.format(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="invoice-summary">
          <span>Subtotal {currency.format(invoice.subtotal)}</span>
          <span>Discount {currency.format(invoice.discount)}</span>
          <span>Tax {currency.format(invoice.tax)}</span>
          <strong>Total {currency.format(invoice.totalAmount)}</strong>
        </div>

        {invoice.notes ? <p className="note-box">{invoice.notes}</p> : null}

        <div className="form-actions">
          {["pending", "paid", "overdue"].map((status) => (
            <button key={status} className="button secondary" onClick={() => setStatus(status)}>
              Mark {status}
            </button>
          ))}
          <button className="button secondary" onClick={() => openWhatsApp("final")}>
            Final Reminder
          </button>
        </div>
      </section>
    </div>
  );
}
