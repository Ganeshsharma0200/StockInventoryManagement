'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface Plan {
  id: string;
  name: string;
  price_monthly: number;
  videos_per_month: number;
  features: string[];
}

interface UsageInfo {
  can_upload: boolean;
  videos_used: number;
  videos_limit: number;
  videos_remaining: number;
  plan: string;
  plan_name: string;
}

export default function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [plansData, usageData] = await Promise.all([
          api.payments.plans().catch(() => ({ plans: [] })),
          api.payments.usage().catch(() => null),
        ]);
        setPlans(plansData.plans as unknown as Plan[]);
        setUsage(usageData as unknown as UsageInfo);
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleUpgrade = async (planId: string) => {
    setUpgrading(planId);
    try {
      const result = await api.payments.checkout(planId);
      // Redirect to Stripe checkout
      if ((result as Record<string, string>).checkout_url) {
        window.location.href = (result as Record<string, string>).checkout_url;
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to start checkout');
    } finally {
      setUpgrading(null);
    }
  };

  const currentPlan = usage?.plan || 'free';
  const usagePercent = usage ? Math.round((usage.videos_used / usage.videos_limit) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Plans & Billing</h2>
        <p className="text-muted-foreground mt-1">Manage your subscription and usage.</p>
      </div>

      {/* Current Usage */}
      {usage && (
        <div className="glass rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Plan</p>
              <p className="text-xl font-bold text-foreground capitalize">{usage.plan_name}</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary capitalize">
              {usage.plan}
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Videos used this month</span>
              <span className="text-foreground font-medium">{usage.videos_used} / {usage.videos_limit}</span>
            </div>
            <div className="h-2 rounded-full bg-surface-light overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${usagePercent >= 90 ? 'bg-error' : usagePercent >= 70 ? 'bg-warning' : 'bg-primary'}`}
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
            {!usage.can_upload && (
              <p className="text-sm text-error mt-2">
                You&apos;ve reached your limit. Upgrade to continue uploading.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Plans Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-xl bg-surface/60 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentPlan = plan.id === currentPlan;
            const isPro = plan.id === 'pro';

            return (
              <div
                key={plan.id}
                className={`relative glass rounded-xl border p-6 transition-all duration-300 hover:border-primary/40 ${
                  isPro ? 'border-primary/50 ring-1 ring-primary/20' : 'border-border'
                }`}
              >
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-primary text-white text-xs font-medium">
                    Most Popular
                  </div>
                )}

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                  <div className="mt-2">
                    <span className="text-3xl font-bold text-foreground">${plan.price_monthly}</span>
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-success shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => !isCurrentPlan && plan.id !== 'free' && handleUpgrade(plan.id)}
                  disabled={isCurrentPlan || upgrading === plan.id}
                  className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${
                    isCurrentPlan
                      ? 'bg-surface-light text-muted cursor-default'
                      : plan.id === 'free'
                      ? 'border border-border text-foreground hover:bg-surface-light cursor-default'
                      : 'gradient-primary text-white hover:opacity-90 shadow-lg'
                  }`}
                >
                  {upgrading === plan.id
                    ? 'Redirecting...'
                    : isCurrentPlan
                    ? 'Current Plan'
                    : plan.id === 'free'
                    ? 'Free Tier'
                    : 'Upgrade'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
