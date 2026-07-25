import { AlertCircle } from "lucide-react";
import { PricingGrid } from "./PricingPage.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export function BillingPage() {
  const { user } = useAuth();

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <span className="eyebrow">Billing</span>
          <h1>Plans and limits</h1>
        </div>
      </div>
      <div className="alert info">
        <AlertCircle size={18} />
        Razorpay can be connected later. In this MVP, admins update plans manually.
      </div>
      <PricingGrid currentPlan={user?.plan} />
    </div>
  );
}
