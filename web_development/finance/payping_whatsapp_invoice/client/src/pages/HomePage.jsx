import { ArrowRight, CheckCircle2, FileText, MessageCircle, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { PricingGrid } from "./PricingPage.jsx";

export function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="eyebrow">WhatsApp-first payment tracking</span>
          <h1>Create invoices and send WhatsApp payment reminders in 30 seconds.</h1>
          <p>
            PayPing helps freelancers and small businesses track pending payments, send professional invoices, and get
            paid faster.
          </p>
          <div className="hero-actions">
            <Link className="button primary" to="/register">
              Start Free
              <ArrowRight size={18} />
            </Link>
            <Link className="button secondary" to="/pricing">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      <section className="section-band problem-band">
        <div className="section-grid">
          <div>
            <span className="eyebrow">The daily mess</span>
            <h2>Still using Excel and manual WhatsApp reminders?</h2>
          </div>
          <div className="plain-list">
            {["Forgotten payments", "Manual invoice making", "No pending payment tracking", "No monthly report"].map(
              (item) => (
                <span key={item}>
                  <CheckCircle2 size={18} />
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      <section className="section-band">
        <div className="section-heading">
          <span className="eyebrow">The PayPing loop</span>
          <h2>Invoice banao, reminder bhejo, payment track karo.</h2>
        </div>
        <div className="feature-row">
          <article>
            <FileText size={26} />
            <h3>Create invoice</h3>
            <p>Customer, item, due date, UPI, total.</p>
          </article>
          <article>
            <MessageCircle size={26} />
            <h3>Send reminder</h3>
            <p>One click opens WhatsApp with the right message.</p>
          </article>
          <article>
            <WalletCards size={26} />
            <h3>Track status</h3>
            <p>Paid, pending, overdue, and monthly summary.</p>
          </article>
        </div>
      </section>

      <section className="section-band pricing-preview">
        <div className="section-heading">
          <span className="eyebrow">Simple Indian pricing</span>
          <h2>Start free. Upgrade when reminders start saving time.</h2>
        </div>
        <PricingGrid compact />
      </section>

      <section className="cta-band">
        <h2>Start tracking your payments today.</h2>
        <Link className="button primary" to="/register">
          Create Free Account
        </Link>
      </section>
    </>
  );
}
