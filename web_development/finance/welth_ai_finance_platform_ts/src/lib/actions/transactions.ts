"use server";

import { db } from "@/lib/db";
import { ensureUserExists } from "@/lib/auth-utils";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const transactionSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(["income", "expense"]),
  category: z.string(),
  description: z.string().optional(),
  date: z.date(),
  isRecurring: z.boolean().default(false),
  recurringFrequency: z.enum(["daily", "weekly", "monthly", "yearly"]).optional(),
  accountId: z.string(),
});

export async function createTransaction(data: z.infer<typeof transactionSchema>) {
  const validatedData = transactionSchema.parse(data);
  const user = await ensureUserExists();

  // Verify account belongs to user
  const account = await db.account.findUnique({
    where: { id: validatedData.accountId },
  });

  if (!account || account.userId !== user.id) {
    throw new Error("Account not found or unauthorized");
  }

  const transaction = await db.transaction.create({
    data: validatedData,
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");

  return transaction;
}

export async function updateTransaction(
  id: string,
  data: Partial<z.infer<typeof transactionSchema>>
) {
  const user = await ensureUserExists();

  // Verify transaction belongs to user
  const transaction = await db.transaction.findUnique({
    where: { id },
    include: { account: true },
  });

  if (!transaction || transaction.account.userId !== user.id) {
    throw new Error("Transaction not found or unauthorized");
  }

  const updated = await db.transaction.update({
    where: { id },
    data: transactionSchema.partial().parse(data),
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");

  return updated;
}

export async function deleteTransaction(id: string) {
  const user = await ensureUserExists();

  // Verify transaction belongs to user
  const transaction = await db.transaction.findUnique({
    where: { id },
    include: { account: true },
  });

  if (!transaction || transaction.account.userId !== user.id) {
    throw new Error("Transaction not found or unauthorized");
  }

  await db.transaction.delete({
    where: { id },
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
}

export async function deleteMultipleTransactions(ids: string[]) {
  const user = await ensureUserExists();

  // Verify all transactions belong to user
  const transactions = await db.transaction.findMany({
    where: { id: { in: ids } },
    include: { account: true },
  });

  const unauthorized = transactions.some((t: any) => t.account.userId !== user.id);
  if (unauthorized) {
    throw new Error("Some transactions are unauthorized");
  }

  await db.transaction.deleteMany({
    where: { id: { in: ids } },
  });

  revalidatePath("/dashboard");
  revalidatePath("/transactions");
}

export async function getTransactions(
  accountId?: string,
  startDate?: Date,
  endDate?: Date,
  type?: "income" | "expense",
  skip: number = 0,
  take: number = 10
) {
  const user = await ensureUserExists();

  const where: any = {};

  if (accountId) {
    const account = await db.account.findUnique({
      where: { id: accountId },
    });
    if (!account || account.userId !== user.id) {
      throw new Error("Unauthorized");
    }
    where.accountId = accountId;
  } else {
    // Get all user's accounts
    const accounts = await db.account.findMany({
      where: { userId: user.id },
      select: { id: true },
    });
    where.accountId = { in: accounts.map((a: { id: string }) => a.id) };
  }

  if (startDate || endDate) {
    where.date = {};
    if (startDate) where.date.gte = startDate;
    if (endDate) where.date.lte = endDate;
  }

  if (type) {
    where.type = type;
  }

  const [transactions, total] = await Promise.all([
    db.transaction.findMany({
      where,
      include: { account: true },
      orderBy: { date: "desc" },
      skip,
      take,
    }),
    db.transaction.count({ where }),
  ]);

  return { transactions, total };
}
