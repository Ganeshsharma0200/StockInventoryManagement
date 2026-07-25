'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { TrendingUp, TrendingDown, Wallet, Target, ArrowRight, Eye, EyeOff, Download } from "lucide-react";
import { exportFinancialSummaryToExcel } from "@/lib/utils/exportToExcel";

export default function DashboardPage() {
  const handleExportData = () => {
    // Mock account data
    const accounts = [
      { id: "1", name: "Checking Account", type: "Checking", balance: 8450.50, income: 5200.00, expense: 3180.75 },
      { id: "2", name: "Savings Account", type: "Savings", balance: 4000.00, income: 0, expense: 0 },
    ];

    // Mock transaction data
    const transactionsData: Parameters<typeof exportFinancialSummaryToExcel>[0] = [
      { id: "1", description: "Coffee Shop", category: "Food & Dining", amount: 5.50, date: "2024-12-17", type: "expense" as const, accountId: "1", accountName: "Checking" },
      { id: "2", description: "Freelance Project", category: "Income", amount: 500.00, date: "2024-12-17", type: "income" as const, accountId: "1", accountName: "Checking" },
      { id: "3", description: "Netflix Subscription", category: "Entertainment", amount: 15.99, date: "2024-12-16", type: "expense" as const, accountId: "1", accountName: "Checking" },
      { id: "4", description: "Grocery Store", category: "Shopping", amount: 85.30, date: "2024-12-15", type: "expense" as const, accountId: "2", accountName: "Savings" },
      { id: "5", description: "Salary Deposit", category: "Income", amount: 3500.00, date: "2024-12-15", type: "income" as const, accountId: "1", accountName: "Checking" },
    ];

    exportFinancialSummaryToExcel(transactionsData, accounts, `financial-summary-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Mock data
  const stats = [
    { label: "Total Balance", value: "$12,450.50", icon: Wallet, color: "from-blue-500 to-blue-600", trend: "+2.5%" },
    { label: "Income (This Month)", value: "$5,200.00", icon: TrendingUp, color: "from-green-500 to-green-600", trend: "+12%" },
    { label: "Expenses (This Month)", value: "$3,180.75", icon: TrendingDown, color: "from-red-500 to-red-600", trend: "-8%" },
    { label: "Budget Usage", value: "68%", icon: Target, color: "from-purple-500 to-purple-600", trend: "On track" },
  ];

  const transactions = [
    { id: 1, name: "Coffee Shop", category: "Food & Dining", amount: "-$5.50", type: "expense", time: "Today" },
    { id: 2, name: "Freelance Project", category: "Income", amount: "+$500.00", type: "income", time: "Today" },
    { id: 3, name: "Netflix Subscription", category: "Entertainment", amount: "-$15.99", type: "expense", time: "Dec 16" },
    { id: 4, name: "Grocery Store", category: "Shopping", amount: "-$85.30", type: "expense", time: "Dec 15" },
    { id: 5, name: "Salary Deposit", category: "Income", amount: "+$3,500.00", type: "income", time: "Dec 15" },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-2xl lg:text-4xl font-bold text-white mb-2">Dashboard</h1>
          <p className="text-sm lg:text-base text-slate-400">Here's your financial overview for this month</p>
        </div>
        <Link href="/dashboard/transactions/add" className="w-full sm:w-auto">
          <Button type="button" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            Add Transaction
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="group relative">
              <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} rounded-2xl opacity-0 group-hover:opacity-10 blur-xl transition-all duration-300`} />
              <Card className="relative bg-slate-800/50 border-white/10 p-4 lg:p-6 backdrop-blur-sm hover:border-white/20 transition-all duration-300 cursor-pointer overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-400 text-xs lg:text-sm font-medium mb-2 truncate">{stat.label}</p>
                    <h3 className="text-xl lg:text-3xl font-bold text-white mb-2 truncate">{stat.value}</h3>
                    <div className={`flex items-center gap-1 text-xs lg:text-sm font-semibold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                      {stat.trend}
                    </div>
                  </div>
                  <div className={`bg-gradient-to-br ${stat.color} p-2 lg:p-3 rounded-xl shadow-lg flex-shrink-0`}>
                    <Icon className="w-5 lg:w-6 h-5 lg:h-6 text-white" />
                  </div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Recent Transactions */}
        <div className="lg:col-span-2">
          <Card className="bg-slate-800/50 border-white/10 backdrop-blur-sm overflow-hidden">
            <div className="px-4 lg:px-6 py-4 border-b border-white/10 flex justify-between items-center gap-2">
              <h2 className="text-lg lg:text-xl font-bold text-white truncate">Recent Transactions</h2>
              <div className="flex items-center gap-2">
                <Button 
                  type="button"
                  onClick={handleExportData}
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-400 hover:text-white hover:bg-white/10 hidden lg:inline-flex"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export All
                </Button>
                <Link href="/dashboard/transactions" className="hidden sm:inline">
                  <Button variant="ghost" size="sm" className="text-blue-400 hover:text-blue-300 hover:bg-white/5">
                    View All
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="divide-y divide-white/5 max-h-96 overflow-y-auto">
              {transactions.map((tx) => (
                <div key={tx.id} className="px-4 lg:px-6 py-3 lg:py-4 hover:bg-white/5 transition-colors duration-300 flex items-center justify-between gap-2 group">
                  <div className="flex items-center gap-2 lg:gap-4 flex-1 min-w-0">
                    <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center font-bold text-white flex-shrink-0 text-sm lg:text-base ${
                      tx.type === "income" 
                        ? "bg-gradient-to-br from-green-500 to-green-600" 
                        : "bg-gradient-to-br from-slate-600 to-slate-700"
                    }`}>
                      {tx.type === "income" ? "+" : "-"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white group-hover:text-blue-400 transition-colors text-sm lg:text-base truncate">{tx.name}</p>
                      <p className="text-xs lg:text-sm text-slate-400 truncate">{tx.category}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold text-sm lg:text-lg ${tx.type === "income" ? "text-green-400" : "text-white"}`}>
                      {tx.amount}
                    </p>
                    <p className="text-xs text-slate-500">{tx.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          {/* Budget Progress */}
          <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Monthly Budget</h3>
              <Target className="w-6 h-6 text-purple-400" />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-300">Used</span>
                  <span className="text-sm font-bold text-white">$3,180.75 / $4,500</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: "68%" }} />
                </div>
              </div>
              <p className="text-xs text-slate-400">You have $1,319.25 remaining</p>
            </div>
          </Card>

          {/* AI Insights */}
          <Card className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-blue-500/30 p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">AI Insights</h3>
              <span className="text-2xl">✨</span>
            </div>
            <div className="space-y-2 text-sm text-slate-300">
              <p>• You're spending 12% more on dining this month</p>
              <p>• Try meal prepping to save 15% on food</p>
              <p>• Your savings rate is up 5% YoY</p>
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-3">
            <Link href="/receipts" className="block">
              <Button className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white justify-center py-6 rounded-xl transition-all duration-300">
                📸 Scan Receipt
              </Button>
            </Link>
            <Link href="/budgets" className="block">
              <Button className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white justify-center py-6 rounded-xl transition-all duration-300">
                🎯 Set Budget
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
