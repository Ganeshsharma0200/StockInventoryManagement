import { Check } from "lucide-react";
import { Link } from "react-router-dom";

export const plans = [
  {
    id: "free",
    name: "Free",
    price: "0",
    bestFor: "Trial users",
    features: ["5 invoices/month", "5 customers", "Basic PDF invoice", "UPI/payment link", "WhatsApp reminder link"]
  },
  {
    id: "starter",
    name: "Starter",
    price: "99",
    bestFor: "Freelancers and tutors",
    features: ["30 invoices/month", "30 customers", "PDF download", "Due date tracking", "Basic monthly summary"]
  },
  {
    id: "pro",
    name: "Pro",
    price: "299",
    bestFor: "Active freelancers",
    featured: true,
    features: ["150 invoices/month", "Business logo", "Remove watermark", "20 bulk reminders/month", "CSV export"]
  },
  {
    id: "business",
    name: "Business",
    price: "599",
    bestFor: "Agencies and teams",
    features: ["Unlimited invoices", "Unlimited customers", "3 business profiles", "2 team members", "Priority support"]
  }
];

export function PricingGrid({ compact = false, currentPlan }) {
  return (
    <div className={compact ? "pricing-grid compact" : "pricing-grid"}>
      {plans.map((plan) => (
        <article className={plan.featured ? "pricing-card featured" : "pricing-card"} key={plan.id}>
          <div>
            <span>{plan.bestFor}</span>
            <h3>{plan.name}</h3>
            <strong>
              INR {plan.price}
              <small>/month</small>
            </strong>
          </div>
          <ul>
            {plan.features.map((feature) => (
              <li key={feature}>
                <Check size={16} />
                {feature}
              </li>
            ))}
          </ul>
          {currentPlan === plan.id ? (
            <span className="current-plan">Current plan</span>
          ) : (
            <Link className="button secondary full" to="/register">
              Start {plan.name}
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

export function PricingPage() {
  return (
    <section className="page-section">
      <div className="section-heading">
        <span className="eyebrow">Pricing</span>
        <h1>Plans for every payment follow-up workflow.</h1>
      </div>
      <PricingGrid />
    </section>
  );
}
