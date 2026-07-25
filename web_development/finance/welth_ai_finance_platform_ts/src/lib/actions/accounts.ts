"use server";

import { db } from "@/lib/db";
import { ensureUserExists } from "@/lib/auth-utils";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const accountSchema = z.object({
  name: z.string().min(1),
  balance: z.number().default(0),
});

export async function createAccount(data: z.infer<typeof accountSchema>) {
  const validatedData = accountSchema.parse(data);
  const user = await ensureUserExists();

  // If this is the first account, make it default
  const existingAccounts = await db.account.findMany({
    where: { userId: user.id },
  });

  const account = await db.account.create({
    data: {
      ...validatedData,
      userId: user.id,
      isDefault: existingAccounts.length === 0,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/accounts");

  return account;
}

export async function updateAccount(
  id: string,
  data: Partial<z.infer<typeof accountSchema>> & { isDefault?: boolean; isHidden?: boolean }
) {
  const user = await ensureUserExists();

  // Verify account belongs to user
  const account = await db.account.findUnique({
    where: { id },
  });

  if (!account || account.userId !== user.id) {
    throw new Error("Account not found or unauthorized");
  }

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await db.account.updateMany({
      where: { userId: user.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  const updated = await db.account.update({
    where: { id },
    data,
  });

  revalidatePath("/dashboard");
  revalidatePath("/accounts");

  return updated;
}

export async function deleteAccount(id: string) {
  const user = await ensureUserExists();

  // Verify account belongs to user
  const account = await db.account.findUnique({
    where: { id },
  });

  if (!account || account.userId !== user.id) {
    throw new Error("Account not found or unauthorized");
  }

  await db.account.delete({
    where: { id },
  });

  revalidatePath("/dashboard");
  revalidatePath("/accounts");
}

export async function getAccountStats(accountId: string) {
  const user = await ensureUserExists();

  const account = await db.account.findUnique({
    where: { id: accountId },
  });

  if (!account || account.userId !== user.id) {
    throw new Error("Unauthorized");
  }

  const now = new Date();
  const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [income, expense, totalIncome, totalExpense] = await Promise.all([
    db.transaction.aggregate({
      where: {
        accountId,
        type: "income",
        date: { gte: currentMonth, lt: nextMonth },
      },
      _sum: { amount: true },
    }),
    db.transaction.aggregate({
      where: {
        accountId,
        type: "expense",
        date: { gte: currentMonth, lt: nextMonth },
      },
      _sum: { amount: true },
    }),
    db.transaction.aggregate({
      where: { accountId, type: "income" },
      _sum: { amount: true },
    }),
    db.transaction.aggregate({
      where: { accountId, type: "expense" },
      _sum: { amount: true },
    }),
  ]);

  return {
    account,
    monthlyIncome: income._sum.amount || 0,
    monthlyExpense: expense._sum.amount || 0,
    totalIncome: totalIncome._sum.amount || 0,
    totalExpense: totalExpense._sum.amount || 0,
  };
}
