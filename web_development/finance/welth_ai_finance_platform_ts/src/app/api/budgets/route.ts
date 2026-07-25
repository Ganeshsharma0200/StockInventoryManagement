import { ensureUserExists } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await ensureUserExists();

    // Get budgets for the user
    const budgets = await db.budget.findMany({
      where: { userId: user.id },
      orderBy: { month: "desc" },
    });

    // Get all transactions for the user's accounts to calculate spending by category
    const userAccounts = await db.account.findMany({
      where: { userId: user.id },
      select: { id: true },
    });

    const accountIds = userAccounts.map(a => a.id);

    if (accountIds.length > 0) {
      const transactions = await db.transaction.findMany({
        where: {
          accountId: { in: accountIds },
          type: "expense", // Only count expenses for budget tracking
        },
        select: {
          category: true,
          amount: true,
          date: true,
        },
      });

      // Update spent amounts for budgets based on transactions
      for (const budget of budgets) {
        const categoryTransactions = transactions.filter(t => {
          const tDate = new Date(t.date);
          const budgetMonth = new Date(budget.month);
          return (
            t.category === budget.category &&
            tDate.getMonth() === budgetMonth.getMonth() &&
            tDate.getFullYear() === budgetMonth.getFullYear()
          );
        });

        const spent = categoryTransactions.reduce((sum, t) => sum + t.amount, 0);

        // Update budget with calculated spent amount
        if (spent !== budget.spent) {
          await db.budget.update({
            where: { id: budget.id },
            data: { spent },
          });
          budget.spent = spent;
        }
      }
    }

    return NextResponse.json(budgets);
  } catch (error) {
    console.error("Error fetching budgets:", error);
    return NextResponse.json(
      { error: "Failed to fetch budgets" },
      { status: 500 }
    );
  }
}
