"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Target, TrendingUp, CheckCircle, Edit2, Plus, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  month: string;
  userId: string;
}

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        const response = await fetch("/api/budgets");
        if (!response.ok) throw new Error("Failed to fetch budgets");
        const data = await response.json();
        setBudgets(data || []);
      } catch (err) {
        console.error("Error fetching budgets:", err);
        setError("Failed to load budgets");
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, []);

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const remaining = totalBudget - totalSpent;

  const categoryIcons: Record<string, string> = {
    "Food & Dining": "🍔",
    "Shopping": "🛍️",
    "Entertainment": "🎬",
    "Transportation": "✈️",
    "Bills & Utilities": "💡",
    "Healthcare": "🏥",
    "Education": "📚",
    "Income": "💰",
    "Other": "📌",
  };

  const getSpentPercentage = (spent: number, limit: number) => {
    if (limit === 0) return 0;
    return Math.min(Math.round((spent / limit) * 100), 100);
  };

  const getStatusColor = (percentage: number) => {
    if (percentage >= 90) return "from-red-500/80 to-red-600/80";
    if (percentage >= 70) return "from-yellow-500/80 to-orange-500/80";
    return "from-purple-500/80 to-pink-500/80";
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Budgets</h1>
            <p className="text-slate-400">Set and track your monthly budgets</p>
          </div>
        </div>
        <div className="text-center text-slate-400">Loading budgets...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Budgets</h1>
            <p className="text-slate-400">Set and track your monthly budgets</p>
          </div>
        </div>
        <div className="text-center text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Budgets</h1>
          <p className="text-slate-400">Set and track your monthly budgets</p>
        </div>
        <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
          <Plus className="w-4 h-4 mr-2" />
          New Budget
        </Button>
      </div>

      {/* Overall Summary Cards */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-slate-200 font-medium">Total Budget</h3>
              <Target className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-3xl font-bold text-white">${totalBudget.toFixed(2)}</p>
            <p className="text-sm text-slate-300 mt-2">This month</p>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-slate-200 font-medium">Total Spent</h3>
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-3xl font-bold text-white">${totalSpent.toFixed(2)}</p>
            <p className="text-sm text-slate-300 mt-2">{overallPercentage}% of budget</p>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 border-green-500/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm text-slate-200 font-medium">Remaining</h3>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <p className={`text-3xl font-bold ${remaining >= 0 ? "text-green-400" : "text-red-400"}`}>
              ${Math.abs(remaining).toFixed(2)}
            </p>
            <p className="text-sm text-slate-300 mt-2">{remaining >= 0 ? "Available" : "Overspent"}</p>
          </Card>
        </div>
      )}

      {/* Main Budget Display */}
      {budgets.length === 0 ? (
        <Card className="bg-slate-800/50 border-white/10 p-12 backdrop-blur-sm text-center">
          <Target className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <p className="text-slate-300 mb-4">No budgets created yet</p>
          <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Budget
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {budgets.map((budget) => {
            const percentage = getSpentPercentage(budget.spent, budget.limit);
            const statusColor = getStatusColor(percentage);
            const icon = categoryIcons[budget.category as keyof typeof categoryIcons] || "📌";

            return (
              <Card
                key={budget.id}
                className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300 cursor-pointer group"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">{budget.category}</h3>
                  <Target className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>

                <div className="space-y-4">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-slate-300">Used</span>
                      <span className="text-sm font-bold text-white">
                        ${budget.spent.toFixed(2)} / ${budget.limit.toFixed(2)}
                      </span>
                    </div>
                    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${statusColor} rounded-full transition-all duration-300`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Remaining Amount */}
                  <p className="text-xs text-slate-400">
                    You have ${Math.max(0, budget.limit - budget.spent).toFixed(2)} remaining
                  </p>
                </div>

                {/* Alert if over budget */}
                {budget.spent > budget.limit && (
                  <div className="mt-4 flex items-center gap-2 p-2 bg-red-500/20 rounded border border-red-500/30">
                    <AlertCircle className="w-4 h-4 text-red-400" />
                    <span className="text-xs text-red-200">Over budget</span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
