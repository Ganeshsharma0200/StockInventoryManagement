"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { createAccount } from "@/lib/actions/accounts";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateAccountPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const balance = formData.get("balance") as string;

      if (!name.trim()) {
        setError("Account name is required");
        setLoading(false);
        return;
      }

      await createAccount({
        name,
        balance: balance ? parseFloat(balance) : 0,
      });

      router.push("/dashboard/accounts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <Link href="/dashboard/accounts">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/10 w-fit">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl lg:text-4xl font-bold text-white">New Bank Account</h1>
          <p className="text-sm lg:text-base text-slate-400">Add a new account to track your finances</p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="bg-slate-800/50 border-white/10 p-4 lg:p-8 backdrop-blur-sm max-w-2xl">
        <form className="space-y-4 lg:space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 lg:p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}

          {/* Account Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Account Name</label>
            <input
              type="text"
              name="name"
              placeholder="e.g., My Checking Account"
              required
              className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm"
            />
          </div>

          {/* Account Type & Currency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Account Type</label>
              <select className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm">
                <option>Checking</option>
                <option>Savings</option>
                <option>Money Market</option>
                <option>CD (Certificate of Deposit)</option>
                <option>Investment</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Currency</label>
              <select className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm">
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
                <option>CAD (C$)</option>
              </select>
            </div>
          </div>

          {/* Bank & Initial Balance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Bank Name</label>
              <input
                type="text"
                placeholder="e.g., Chase Bank"
                className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Initial Balance</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-white font-semibold text-sm">$</span>
                <input
                  type="number"
                  name="balance"
                  step="0.01"
                  placeholder="0.00"
                  defaultValue="0"
                  className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 pl-8 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm"
                />
              </div>
            </div>
          </div>

          {/* Account Number & Routing Number */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Account Number (Last 4 digits)</label>
              <input
                type="text"
                placeholder="e.g., 1234"
                maxLength={4}
                className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Account Category</label>
              <select className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors text-sm">
                <option>Personal</option>
                <option>Business</option>
                <option>Joint</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description (optional)</label>
            <textarea
              placeholder="Add any notes about this account..."
              rows={2}
              className="w-full bg-slate-900/50 border border-white/10 text-white px-4 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors resize-none text-sm"
            />
          </div>

          {/* Set as Default */}
          <div className="flex items-center gap-3 p-3 lg:p-4 bg-white/5 rounded-lg border border-white/10">
            <input
              type="checkbox"
              id="default"
              className="w-4 h-4 accent-blue-500 cursor-pointer"
            />
            <label htmlFor="default" className="text-xs lg:text-sm text-slate-300 cursor-pointer flex-1">
              Set as default account for new transactions
            </label>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 lg:pt-6 border-t border-white/10">
            <Link href="/dashboard/accounts" className="w-full sm:w-auto order-2 sm:order-1">
              <Button 
                variant="outline" 
                className="w-full border-white/20 text-white hover:bg-white/10 text-sm"
                disabled={loading}
              >
                Cancel
              </Button>
            </Link>
            <Button 
              type="submit"
              className="w-full sm:flex-1 sm:order-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              <Plus className="w-4 h-4 mr-2" />
              {loading ? "Creating..." : "Create Account"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
