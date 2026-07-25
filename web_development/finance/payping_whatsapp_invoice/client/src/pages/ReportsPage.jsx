import { Download } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { currency, humanDate } from "../utils/format.js";

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ReportsPage() {
  const { user } = useAuth();
  const now = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  async function loadReport() {
    setError("");
    try {
      const { data } = await api.get("/reports/monthly", { params: { month, year } });
      setReport(data);
    } catch (err) {
      setReport(null);
      setError(err.displayMessage);
    }
  }

  useEffect(() => {
    loadReport();
  }, []);

  async function exportCsv() {
    try {
      const { data } = await api.get("/reports/export-csv", {
        params: { month, year },
        responseType: "blob"
      });
      downloadBlob(data, `payping-${year}-${month}.csv`);
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Reports</span>
          <h1>Monthly summary</h1>
        </div>
        <button className="button secondary" onClick={exportCsv} disabled={!["pro", "business"].includes(user?.plan)}>
          <Download size={17} />
          Export CSV
        </button>
      </div>

      <section className="panel">
        <div className="toolbar">
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            {Array.from({ length: 12 }, (_, index) => (
              <option key={index + 1} value={String(index + 1)}>
                {new Date(2026, index, 1).toLocaleString("en-IN", { month: "long" })}
              </option>
            ))}
          </select>
          <input value={year} onChange={(event) => setYear(event.target.value)} />
          <button className="button primary" onClick={loadReport}>
            View Report
          </button>
        </div>
      </section>

      {error ? <div className="alert error">{error}</div> : null}

      {report ? (
        <>
          <div className="stat-grid four">
            <article className="stat-card blue">
              <span>Total</span>
              <strong>{currency.format(report.summary.total)}</strong>
            </article>
            <article className="stat-card green">
              <span>Paid</span>
              <strong>{currency.format(report.summary.paid)}</strong>
            </article>
            <article className="stat-card amber">
              <span>Pending</span>
              <strong>{currency.format(report.summary.pending)}</strong>
            </article>
            <article className="stat-card red">
              <span>Overdue</span>
              <strong>{currency.format(report.summary.overdue)}</strong>
            </article>
          </div>

          <section className="panel">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Due</th>
                    <th>Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {report.invoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td>{invoice.invoiceNumber}</td>
                      <td>{invoice.customerId?.name}</td>
                      <td>{currency.format(invoice.totalAmount)}</td>
                      <td>
                        <StatusBadge status={invoice.status} />
                      </td>
                      <td>{humanDate(invoice.invoiceDate)}</td>
                      <td>{humanDate(invoice.dueDate)}</td>
                      <td>{humanDate(invoice.paidDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
