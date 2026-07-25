import { inngest } from "./client";
import { db } from "@/lib/db";
import { addMonths, getDate } from "date-fns";

export const processRecurringTransactions = inngest.createFunction(
  { id: "process-recurring-transactions" },
  { cron: "0 2 * * *" }, // Daily at 2 AM
  async () => {
    const transactions = await db.transaction.findMany({
      where: { isRecurring: true },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const transaction of transactions) {
      const lastDate = transaction.date;
      let nextDate = new Date(lastDate);

      switch (transaction.recurringFrequency) {
        case "daily":
          nextDate.setDate(nextDate.getDate() + 1);
          break;
        case "weekly":
          nextDate.setDate(nextDate.getDate() + 7);
          break;
        case "monthly":
          nextDate = addMonths(nextDate, 1);
          break;
        case "yearly":
          nextDate = addMonths(nextDate, 12);
          break;
      }

      nextDate.setHours(0, 0, 0, 0);

      if (nextDate <= today) {
        await db.transaction.create({
          data: {
            amount: transaction.amount,
            type: transaction.type,
            category: transaction.category,
            description: transaction.description,
            date: new Date(),
            isRecurring: true,
            recurringFrequency: transaction.recurringFrequency,
            accountId: transaction.accountId,
          },
        });
      }
    }

    return { processedCount: transactions.length };
  }
);

export const sendBudgetAlerts = inngest.createFunction(
  { id: "send-budget-alerts" },
  { cron: "0 9 * * *" }, // Daily at 9 AM
  async () => {
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const budgets = await db.budget.findMany({
      where: { month: currentMonth },
      include: { user: true },
    });

    for (const budget of budgets) {
      const spent = budget.spent || 0;
      const percentUsed = (spent / budget.limit) * 100;

      // Send alert if 80% or more of budget is spent
      if (percentUsed >= 80) {
        // TODO: Integrate with email service (Resend)
        console.log(
          `Budget alert for ${budget.user.email} (${budget.category}): ${percentUsed.toFixed(1)}% spent ($${spent}/$${budget.limit})`
        );
      }
    }

    return { alertsProcessed: budgets.length };
  }
);

export const generateMonthlyReport = inngest.createFunction(
  { id: "generate-monthly-report" },
  { cron: "0 8 1 * *" }, // First day of month at 8 AM
  async () => {
    const users = await db.user.findMany();

    for (const user of users) {
      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      const accounts = await db.account.findMany({
        where: { userId: user.id },
        select: { id: true },
      });

      const income = await db.transaction.aggregate({
        where: {
          accountId: { in: accounts.map((a: { id: string }) => a.id) },
          type: "income",
          date: {
            gte: lastMonth,
            lt: new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 1),
          },
        },
        _sum: { amount: true },
      });

      const expenses = await db.transaction.aggregate({
        where: {
          accountId: { in: accounts.map((a: { id: string }) => a.id) },
          type: "expense",
          date: {
            gte: lastMonth,
            lt: new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 1),
          },
        },
        _sum: { amount: true },
      });

      // TODO: Send monthly report email via Resend
      console.log(`Monthly report for ${user.email}:
        Income: ${income._sum.amount || 0}
        Expenses: ${expenses._sum.amount || 0}
        Net: ${(income._sum.amount || 0) - (expenses._sum.amount || 0)}
      `);
    }

    return { reportsGenerated: users.length };
  }
);
