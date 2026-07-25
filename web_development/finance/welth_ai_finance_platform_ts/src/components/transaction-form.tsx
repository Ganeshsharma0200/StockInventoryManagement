"use client";

import { useState } from "react";
import { createTransaction } from "@/lib/actions/transactions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TRANSACTION_CATEGORIES } from "@/lib/utils";
import { useRouter } from "next/navigation";

export function TransactionForm({ accountId }: { accountId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formData = new FormData(e.currentTarget);
      
      await createTransaction({
        amount: parseFloat(formData.get("amount") as string),
        type: (formData.get("type") as "income" | "expense"),
        category: formData.get("category") as string,
        description: (formData.get("description") as string) || undefined,
        date: new Date(formData.get("date") as string),
        isRecurring: formData.get("isRecurring") === "on",
        recurringFrequency: (formData.get("recurringFrequency") as any) || undefined,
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
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Type</label>
          <select
            name="type"
            required
            className="mt-1 w-full p-2 border rounded-md"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Category</label>
          <select
            name="category"
            required
            className="mt-1 w-full p-2 border rounded-md"
          >
            {TRANSACTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Amount</label>
        <Input
          name="amount"
          type="number"
          step="0.01"
          placeholder="0.00"
          required
          className="mt-1"
        />
      </div>

      <div>
        <label className="text-sm font-medium">Date</label>
        <Input
          name="date"
          type="date"
          required
          className="mt-1"
          defaultValue={new Date().toISOString().split("T")[0]}
        />
      </div>

      <div>
        <label className="text-sm font-medium">Description</label>
        <textarea
          name="description"
          className="mt-1 w-full p-2 border rounded-md"
          rows={3}
          placeholder="Enter transaction description..."
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isRecurring"
          name="isRecurring"
          className="rounded"
        />
        <label htmlFor="isRecurring" className="text-sm">
          Make this a recurring transaction
        </label>
      </div>

      <div id="recurringOptions" className="hidden">
        <label className="text-sm font-medium">Frequency</label>
        <select
          name="recurringFrequency"
          className="mt-1 w-full p-2 border rounded-md"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creating..." : "Create Transaction"}
      </Button>
    </form>
  );
}
