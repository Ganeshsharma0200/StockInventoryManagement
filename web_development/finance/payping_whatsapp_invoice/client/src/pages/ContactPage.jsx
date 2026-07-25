import { Mail, MapPin, Phone } from "lucide-react";

export function ContactPage() {
  return (
    <section className="page-section contact-layout">
      <div>
        <span className="eyebrow">Contact</span>
        <h1>Talk to PayPing.</h1>
        <p className="lead-text">For MVP feedback, plan upgrades, or early agency access.</p>
      </div>
      <div className="contact-panel">
        <a href="mailto:support@payping.local">
          <Mail size={18} />
          support@payping.local
        </a>
        <a href="tel:+919999999999">
          <Phone size={18} />
          +91 99999 99999
        </a>
        <span>
          <MapPin size={18} />
          India
        </span>
      </div>
    </section>
  );
}
