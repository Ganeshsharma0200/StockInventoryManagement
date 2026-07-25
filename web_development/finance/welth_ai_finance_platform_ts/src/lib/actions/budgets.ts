"use server";

import { db } from "@/lib/db";
import { ensureUserExists } from "@/lib/auth-utils";
import { revalidatePath } from "next/cache";

export async function setBudget(
  category: string,
  limit: number,
  month: Date
) {
  const user = await ensureUserExists();

  // Normalize month to first day
  const normalizedMonth = new Date(month.getFullYear(), month.getMonth(), 1);

  const budget = await db.budget.upsert({
    where: {
      userId_category_month: {
        userId: user.id,
        category,
        month: normalizedMonth,
      },
    },
    update: { limit },
    create: {
      category,
      limit,
      spent: 0,
      month: normalizedMonth,
      userId: user.id,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/budgets");

  return budget;
}

export async function getBudget(category: string, month: Date) {
  const user = await ensureUserExists();
  const normalizedMonth = new Date(month.getFullYear(), month.getMonth(), 1);

  const budget = await db.budget.findUnique({
    where: {
      userId_category_month: {
        userId: user.id,
        category,
        month: normalizedMonth,
      },
    },
  });

  return budget;
}

export async function getCurrentMonthBudgetStatus() {
  const user = await ensureUserExists();
  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  // Get all budgets for current month
  const budgets = await db.budget.findMany({
    where: {
      userId: user.id,
      month: currentMonth,
    },
  });

  // Get all expenses for current month by category
  const userAccounts = await db.account.findMany({
    where: { userId: user.id },
    select: { id: true },
  });

  const expenses = await db.transaction.groupBy({
    by: ["category"],
    where: {
      accountId: { in: userAccounts.map((a: { id: string }) => a.id) },
      type: "expense",
      date: { gte: currentMonth, lt: nextMonth },
    },
    _sum: { amount: true },
  });

  const expensesByCategory = expenses.reduce(
    (acc: any, e: any) => {
      acc[e.category] = e._sum.amount || 0;
      return acc;
    },
    {}
  );

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = Object.values(expensesByCategory).reduce(
    (sum: number, amount: any) => sum + amount,
    0
  );

  return {
    budgets,
    expensesByCategory,
    totalBudget,
    totalSpent,
    remaining: totalBudget - totalSpent,
    percentUsed: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
  };
}
