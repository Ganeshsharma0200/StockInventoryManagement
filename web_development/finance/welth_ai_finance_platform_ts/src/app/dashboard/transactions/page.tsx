'use client';

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Trash2, Edit2, Filter, Download, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { exportTransactionsToExcel } from "@/lib/utils/exportToExcel";
import { useEffect, useState } from "react";
import { deleteTransaction } from "@/lib/actions/transactions";

interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  account: {
    name: string;
  };
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch("/api/transactions");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        
        // Calculate totals
        let totalIncome = 0;
        let totalExpenses = 0;
        
        data.forEach((tx: any) => {
          if (tx.type === 'income') {
            totalIncome += tx.amount;
          } else {
            totalExpenses += tx.amount;
          }
        });
        
        setTransactions(data);
        setIncome(totalIncome);
        setExpenses(totalExpenses);
      } catch (err) {
        console.error("Error fetching transactions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const handleExport = () => {
    if (transactions.length === 0) {
      alert("No transactions to export");
      return;
    }

    const formattedTransactions: Parameters<typeof exportTransactionsToExcel>[0] = transactions.map(tx => ({
      id: tx.id,
      date: tx.date,
      description: tx.description,
      category: tx.category,
      amount: Math.abs(tx.amount),
      type: tx.type,
      accountName: tx.account.name,
      accountId: tx.account.name,
    }));
    
    exportTransactionsToExcel(formattedTransactions, `transactions-${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this transaction?")) {
      try {
        await deleteTransaction(id);
        setTransactions(transactions.filter(t => t.id !== id));
      } catch (err) {
        console.error("Error deleting transaction:", err);
        alert("Failed to delete transaction");
      }
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-2xl lg:text-4xl font-bold text-white mb-2">Transactions</h1>
          <p className="text-sm lg:text-base text-slate-400">Track and manage all your income and expenses</p>
        </div>
        <Link href="/dashboard/transactions/add" className="w-full sm:w-auto">
          <Button type="button" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Button>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-2">Total Income</p>
              <h3 className="text-3xl font-bold text-green-400">${income.toFixed(2)}</h3>
            </div>
            <div className="bg-green-500/20 p-3 rounded-xl">
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/20 to-pink-500/20 border-red-500/30 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-2">Total Expenses</p>
              <h3 className="text-3xl font-bold text-red-400">${expenses.toFixed(2)}</h3>
            </div>
            <div className="bg-red-500/20 p-3 rounded-xl">
              <TrendingDown className="w-8 h-8 text-red-400" />
            </div>
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border-blue-500/30 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-2">Net Balance</p>
              <h3 className="text-3xl font-bold text-blue-400">${(income - expenses).toFixed(2)}</h3>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-xl">
              <Wallet className="w-8 h-8 text-blue-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-slate-800/50 border-white/10 p-4 lg:p-6 backdrop-blur-sm">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-slate-400" />
          <h3 className="text-base lg:text-lg font-semibold text-white">Filters</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          <div>
            <label className="text-xs lg:text-sm text-slate-400 font-medium">Type</label>
            <select className="mt-2 w-full bg-slate-900/50 border border-white/10 text-white text-sm px-3 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors">
              <option>All</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
          </div>
          <div>
            <label className="text-xs lg:text-sm text-slate-400 font-medium">Category</label>
            <select className="mt-2 w-full bg-slate-900/50 border border-white/10 text-white text-sm px-3 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors">
              <option>All Categories</option>
              <option>Food & Dining</option>
              <option>Shopping</option>
              <option>Entertainment</option>
              <option>Income</option>
            </select>
          </div>
          <div className="hidden md:block">
            <label className="text-xs lg:text-sm text-slate-400 font-medium">From Date</label>
            <input type="date" className="mt-2 w-full bg-slate-900/50 border border-white/10 text-white text-sm px-3 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors" />
          </div>
          <div className="hidden lg:block">
            <label className="text-xs lg:text-sm text-slate-400 font-medium">To Date</label>
            <input type="date" className="mt-2 w-full bg-slate-900/50 border border-white/10 text-white text-sm px-3 py-2 rounded-lg focus:border-blue-500 focus:outline-none transition-colors" />
          </div>
        </div>
      </Card>

      {/* Transactions List */}
      <Card className="bg-slate-800/50 border-white/10 backdrop-blur-sm overflow-hidden">
        <div className="px-4 lg:px-6 py-4 border-b border-white/10 flex justify-between items-center gap-2">
          <h3 className="text-base lg:text-lg font-bold text-white truncate">Recent Transactions</h3>
          <Button 
            type="button"
            onClick={handleExport}
            variant="ghost" 
            size="sm" 
            className="text-slate-400 hover:text-white hover:bg-white/10 hidden sm:inline-flex"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        {loading ? (
          <div className="px-4 lg:px-6 py-8 text-center text-slate-400">
            Loading transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div className="px-4 lg:px-6 py-8 text-center text-slate-400">
            No transactions found. <Link href="/dashboard/transactions/add" className="text-blue-400 hover:text-blue-300">Add one</Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5 max-h-96 overflow-y-auto">
            {transactions.map((tx) => (
              <div key={tx.id} className="px-4 lg:px-6 py-3 lg:py-4 hover:bg-white/5 transition-colors duration-300 flex items-center justify-between gap-2 group">
                <div className="flex items-center gap-2 lg:gap-4 flex-1 min-w-0">
                  <div className="text-lg lg:text-2xl flex-shrink-0">
                    {tx.type === "income" ? "📈" : "📉"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-white group-hover:text-blue-400 transition-colors text-sm lg:text-base truncate">{tx.description}</p>
                    <div className="flex items-center gap-2 text-xs lg:text-sm flex-wrap">
                      <span className="px-2 py-1 bg-white/10 text-slate-300 rounded-full text-xs">{tx.category}</span>
                      <span className="text-slate-500 hidden sm:inline">{tx.account.name}</span>
                      <span className="text-slate-600">{new Date(tx.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-base lg:text-lg font-bold ${tx.type === "income" ? "text-green-400" : "text-white"}`}>
                    {tx.type === "income" ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity hidden lg:flex">
                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white hover:bg-white/10">
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    onClick={() => handleDelete(tx.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
