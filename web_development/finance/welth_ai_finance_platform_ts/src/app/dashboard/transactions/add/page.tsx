"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronLeft, Plus, AlertCircle } from "lucide-react";
import { createTransaction } from "@/lib/actions/transactions";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Account {
  id: string;
  name: string;
  balance: number;
}

export default function AddTransactionPage() {
  const [loading, setLoading] = useState(false);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showRecurring, setShowRecurring] = useState(false);
  const router = useRouter();

  const categories = [
    "Food & Dining", "Shopping", "Entertainment", "Transportation",
    "Bills & Utilities", "Healthcare", "Education", "Income", "Other"
  ];

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await fetch("/api/accounts");
        if (!response.ok) throw new Error("Failed to fetch accounts");
        const data = await response.json();
        setAccounts(data || []);
      } catch (err) {
        console.error("Error fetching accounts:", err);
        setError("Could not load accounts. Please try again.");
      } finally {
        setAccountsLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData(e.currentTarget);
      const amount = formData.get("amount") as string;
      const type = formData.get("type") as string;
      const category = formData.get("category") as string;
      const description = formData.get("description") as string;
      const date = formData.get("date") as string;
      const accountId = formData.get("accountId") as string;
      const isRecurring = formData.get("isRecurring") === "on";
      const recurringFrequency = formData.get("recurringFrequency") as string;

      if (!amount || !type || !category || !date || !accountId) {
        setError("Please fill in all required fields");
        setLoading(false);
        return;
      }

      if (parseFloat(amount) <= 0) {
        setError("Amount must be greater than 0");
        setLoading(false);
        return;
      }

      await createTransaction({
        amount: parseFloat(amount),
        type: type as "income" | "expense",
        category,
        description: description || undefined,
        date: new Date(date),
        isRecurring,
        recurringFrequency: (recurringFrequency || undefined) as "daily" | "weekly" | "monthly" | "yearly" | undefined,
        accountId,
      });

      router.push("/dashboard/transactions");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <Link href="/dashboard/transactions">
          <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/10 w-fit">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl lg:text-4xl font-bold text-white">Add Transaction</h1>
          <p className="text-sm lg:text-base text-slate-400">Create a new transaction record</p>
        </div>
      </div>

      {/* Form Card */}
      <Card className="bg-slate-800/50 border-white/10 p-6 lg:p-8 backdrop-blur-sm max-w-3xl">
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Error Message */}
          {error && (
            <div className="flex gap-3 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* Amount & Type Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Amount <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-white font-bold text-base">$</span>
                <input
                  type="number"
                  name="amount"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  required
                  disabled={loading}
                  className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 pl-8 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Type <span className="text-red-400">*</span>
              </label>
              <select
                name="type"
                required
                disabled={loading}
                className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50 cursor-pointer"
              >
                <option value="">Select Type</option>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>

          {/* Account & Category Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Account <span className="text-red-400">*</span>
              </label>
              {accountsLoading ? (
                <div className="w-full bg-slate-900/50 border border-white/20 text-slate-400 px-4 py-3 rounded-lg flex items-center justify-center">
                  Loading accounts...
                </div>
              ) : accounts.length === 0 ? (
                <Link href="/dashboard/accounts/create" className="w-full">
                  <Button type="button" className="w-full justify-start bg-slate-900/50 border border-white/20 text-slate-400 hover:bg-slate-900/70 hover:border-blue-500/50 px-4 py-3 rounded-lg">
                    Create an account first
                  </Button>
                </Link>
              ) : (
                <select
                  name="accountId"
                  required
                  disabled={loading}
                  className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50 cursor-pointer"
                >
                  <option value="">Select Account</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (${acc.balance.toFixed(2)})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Category <span className="text-red-400">*</span>
              </label>
              <select
                name="category"
                required
                disabled={loading}
                className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50 cursor-pointer"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Description Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Date <span className="text-red-400">*</span>
              </label>
              <input
                type="date"
                name="date"
                required
                disabled={loading}
                defaultValue={new Date().toISOString().split("T")[0]}
                className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Description (optional)
              </label>
              <input
                type="text"
                name="description"
                placeholder="e.g., Coffee at Starbucks"
                disabled={loading}
                className="w-full bg-slate-900/50 border border-white/20 text-white placeholder-slate-500 px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50"
              />
            </div>
          </div>

          {/* Recurring Checkbox */}
          <label className="flex items-center gap-3 p-4 bg-white/5 rounded-lg border border-white/10 cursor-pointer hover:bg-white/10 transition-colors">
            <input
              type="checkbox"
              name="isRecurring"
              checked={showRecurring}
              onChange={(e) => setShowRecurring(e.target.checked)}
              disabled={loading}
              className="w-5 h-5 accent-blue-500 cursor-pointer rounded disabled:opacity-50"
            />
            <span className="text-sm font-medium text-slate-300">
              This is a recurring transaction
            </span>
          </label>

          {/* Recurring Frequency (Conditionally shown) */}
          {showRecurring && (
            <div>
              <label className="block text-sm font-semibold text-slate-200 mb-2">
                Frequency
              </label>
              <select
                name="recurringFrequency"
                disabled={loading}
                className="w-full bg-slate-900/50 border border-white/20 text-white px-4 py-3 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all text-base disabled:opacity-50 cursor-pointer"
              >
                <option value="">Select Frequency</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-white/10">
            <Link href="/dashboard/transactions" className="w-full sm:w-auto order-2 sm:order-1">
              <Button
                type="button"
                variant="outline"
                className="w-full border-white/20 text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-50"
                disabled={loading}
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              className="w-full sm:flex-1 sm:order-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              disabled={loading || accountsLoading || accounts.length === 0}
            >
              <Plus className="w-4 h-4 mr-2" />
              {loading ? "Saving..." : "Save Transaction"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
