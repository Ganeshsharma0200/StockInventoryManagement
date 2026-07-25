"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Wallet, CreditCard, PiggyBank, Trash2, Edit2, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteAccount } from "@/lib/actions/accounts";

interface Account {
  id: string;
  name: string;
  balance: number;
  isDefault: boolean;
  userId: string;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await fetch("/api/accounts");
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setAccounts(data);
      } catch (err) {
        console.error("Error fetching accounts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this account?")) {
      try {
        await deleteAccount(id);
        setAccounts(accounts.filter(a => a.id !== id));
      } catch (err) {
        console.error("Error deleting account:", err);
        alert("Failed to delete account");
      }
    }
  };

  const colors = [
    "from-blue-500 to-blue-600",
    "from-green-500 to-green-600",
    "from-purple-500 to-purple-600",
    "from-pink-500 to-pink-600",
    "from-indigo-500 to-indigo-600",
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-2xl lg:text-4xl font-bold text-white mb-2">Accounts</h1>
          <p className="text-sm lg:text-base text-slate-400">Manage your financial accounts and track balances</p>
        </div>
        <Link href="/dashboard/accounts/create" className="w-full sm:w-auto">
          <Button type="button" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
            <Plus className="w-4 h-4 mr-2" />
            New Account
          </Button>
        </Link>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-slate-400">
            Loading accounts...
          </div>
        ) : accounts.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-slate-400">
            No accounts yet. <Link href="/dashboard/accounts/create" className="text-blue-400 hover:text-blue-300">Create one</Link>
          </div>
        ) : (
          <>
            {accounts.map((account, index) => (
              <div key={account.id} className="group relative">
                <div className={`absolute inset-0 bg-gradient-to-r ${colors[index % colors.length]} rounded-2xl opacity-0 group-hover:opacity-10 blur-xl transition-all duration-300`} />
                <Card className="relative bg-slate-800/50 border-white/10 p-4 lg:p-6 backdrop-blur-sm hover:border-white/20 transition-all duration-300 h-full flex flex-col overflow-hidden">
                  {/* Background Gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${colors[index % colors.length]} opacity-5`} />
                  
                  {/* Content */}
                  <div className="relative z-10 flex flex-col h-full">
                    {/* Top Section */}
                    <div className="flex justify-between items-start mb-4 lg:mb-6 gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg lg:text-xl font-bold text-white truncate">{account.name}</h3>
                          {account.isDefault && (
                            <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-xs lg:text-sm text-slate-400 truncate">Active Account</p>
                      </div>
                      <div className={`bg-gradient-to-br ${colors[index % colors.length]} p-2 lg:p-3 rounded-xl flex-shrink-0`}>
                        <Wallet className="w-5 lg:w-6 h-5 lg:h-6 text-white" />
                      </div>
                    </div>

                    {/* Balance */}
                    <div className="mb-4 lg:mb-6">
                      <p className="text-slate-400 text-xs lg:text-sm font-medium mb-1">Balance</p>
                      <h2 className="text-2xl lg:text-4xl font-bold text-white truncate">${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h2>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-auto pt-3 lg:pt-4 border-t border-white/10">
                      <Button variant="ghost" size="sm" className="flex-1 text-slate-300 hover:text-white hover:bg-white/10 text-xs lg:text-sm">
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="flex-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs lg:text-sm"
                        onClick={() => handleDelete(account.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </>
        )}

        {/* Add New Account Card */}
        <Link href="/dashboard/accounts/create" className="group">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl opacity-0 group-hover:opacity-10 blur-xl transition-all duration-300" />
            <Card className="relative bg-slate-800/50 border-2 border-dashed border-white/20 p-6 backdrop-blur-sm hover:border-white/40 transition-all duration-300 h-full flex items-center justify-center cursor-pointer group-hover:bg-slate-800/70">
              <div className="text-center">
                <div className="bg-white/10 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-all">
                  <Plus className="w-8 h-8 text-white" />
                </div>
                <p className="text-white font-semibold">Add Account</p>
                <p className="text-sm text-slate-400 mt-1">Create a new account</p>
              </div>
            </Card>
          </div>
        </Link>
      </div>
    </div>
  );
}
