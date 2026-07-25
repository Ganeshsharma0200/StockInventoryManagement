import { AlertTriangle, FilePlus2, IndianRupee, ReceiptText, WalletCards } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { EmptyState } from "../components/EmptyState.jsx";
import { LimitMeter } from "../components/LimitMeter.jsx";
import { StatCard } from "../components/StatCard.jsx";
import { StatusBadge } from "../components/StatusBadge.jsx";
import { currency, humanDate } from "../utils/format.js";

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [statsRes, recentRes, overdueRes] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/dashboard/recent-invoices"),
        api.get("/dashboard/overdue")
      ]);
      setStats(statsRes.data);
      setRecent(recentRes.data.invoices);
      setOverdue(overdueRes.data.invoices);
    } catch (err) {
      setError(err.displayMessage);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (error) return <div className="alert error">{error}</div>;
  if (!stats) return <div className="page-loader">Loading dashboard...</div>;

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Payment snapshot</h1>
        </div>
        <Link className="button primary" to="/app/invoices/new">
          <FilePlus2 size={18} />
          Create Invoice
        </Link>
      </div>

      <div className="stat-grid">
        <StatCard label="Total invoices" value={stats.stats.totalInvoices} icon={ReceiptText} tone="blue" />
        <StatCard label="Paid amount" value={currency.format(stats.stats.totalPaidAmount)} icon={IndianRupee} tone="green" />
        <StatCard label="Pending amount" value={currency.format(stats.stats.totalPendingAmount)} icon={WalletCards} tone="amber" />
        <StatCard label="Overdue invoices" value={stats.stats.overdueInvoices} icon={AlertTriangle} tone="red" />
        <StatCard label="This month revenue" value={currency.format(stats.stats.thisMonthRevenue)} icon={IndianRupee} tone="violet" />
      </div>

      <div className="usage-row">
        <LimitMeter label="Invoices used" used={stats.usage.invoicesUsed} limit={stats.usage.limits.invoices} />
        <LimitMeter label="Customers used" used={stats.usage.customersUsed} limit={stats.usage.limits.customers} />
      </div>

      <div className="split-layout">
        <section className="panel">
          <div className="panel-header">
            <h2>Recent invoices</h2>
            <Link to="/app/invoices">View all</Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState title="No invoices yet" action={<Link to="/app/invoices/new">Create invoice</Link>} />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Due</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((invoice) => (
                    <tr key={invoice._id}>
                      <td>
                        <Link to={`/app/invoices/${invoice._id}`}>{invoice.invoiceNumber}</Link>
                      </td>
                      <td>{invoice.customerId?.name}</td>
                      <td>{humanDate(invoice.dueDate)}</td>
                      <td>{currency.format(invoice.totalAmount)}</td>
                      <td>
                        <StatusBadge status={invoice.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Overdue payments</h2>
          </div>
          {overdue.length === 0 ? (
            <EmptyState title="No overdue payments" />
          ) : (
            <div className="compact-list">
              {overdue.slice(0, 6).map((invoice) => (
                <Link to={`/app/invoices/${invoice._id}`} key={invoice._id}>
                  <span>{invoice.customerId?.name}</span>
                  <strong>{currency.format(invoice.totalAmount)}</strong>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
