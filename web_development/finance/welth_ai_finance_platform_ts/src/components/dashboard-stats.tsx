"use client";

import { useState, useEffect } from "react";
import { getAccountStats } from "@/lib/actions/accounts";
import { getCurrentMonthBudgetStatus } from "@/lib/actions/budgets";
import { formatCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Target, Wallet } from "lucide-react";

export function DashboardStats({ accountId }: { accountId: string }) {
  const [stats, setStats] = useState<any>(null);
  const [budget, setBudget] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsData, budgetData] = await Promise.all([
          getAccountStats(accountId),
          getCurrentMonthBudgetStatus(),
        ]);
        setStats(statsData);
        setBudget(budgetData);
      } catch (error) {
        console.error("Error loading stats:", error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [accountId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="grid grid-cols-4 gap-4 mb-8">
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Month Income</p>
            <p className="text-2xl font-bold mt-2">
              {formatCurrency(stats?.monthlyIncome || 0)}
            </p>
          </div>
          <TrendingUp className="w-8 h-8 text-green-500" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Month Expenses</p>
            <p className="text-2xl font-bold mt-2">
              {formatCurrency(stats?.monthlyExpense || 0)}
            </p>
          </div>
          <TrendingDown className="w-8 h-8 text-red-500" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Budget Limit</p>
            <p className="text-2xl font-bold mt-2">
              {budget?.budget ? formatCurrency(budget.budget.amount) : "Not set"}
            </p>
          </div>
          <Target className="w-8 h-8 text-blue-500" />
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-600 text-sm">Account Balance</p>
            <p className="text-2xl font-bold mt-2">
              {formatCurrency(stats?.account?.balance || 0)}
            </p>
          </div>
          <Wallet className="w-8 h-8 text-purple-500" />
        </div>
      </Card>
    </div>
  );
}
