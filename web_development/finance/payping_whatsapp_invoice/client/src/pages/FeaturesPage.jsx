import { BarChart3, Download, FilePlus2, MessageSquareText, ShieldCheck, Users } from "lucide-react";

const features = [
  ["Customer management", "Create customers and keep invoice history in one place.", Users],
  ["Fast invoices", "Add items, discount, tax, notes, due date, and payment method.", FilePlus2],
  ["PDF download", "Generate clean invoice PDFs with watermark rules by plan.", Download],
  ["WhatsApp reminder", "Open WhatsApp with a ready payment reminder message.", MessageSquareText],
  ["Dashboard", "See paid, pending, overdue, revenue, and plan usage.", BarChart3],
  ["Secure access", "JWT auth, hashed passwords, and protected dashboard routes.", ShieldCheck]
];

export function FeaturesPage() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <span className="eyebrow">Features</span>
        <h1>Everything needed for the first PayPing MVP.</h1>
      </div>
      <div className="feature-grid">
        {features.map(([title, text, Icon]) => (
          <article key={title}>
            <Icon size={24} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
