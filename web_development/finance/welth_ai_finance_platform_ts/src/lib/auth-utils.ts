import { auth } from "@clerk/nextjs/server";
import { db } from "./db";

export async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await db.user.findUnique({
    where: { clerkId: userId },
  });

  return user;
}

export async function ensureUserExists() {
  const { userId, sessionClaims } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const email = sessionClaims?.email as string;

  const user = await db.user.upsert({
    where: { clerkId: userId },
    update: {},
    create: {
      clerkId: userId,
      email: email || `user_${userId}@example.com`,
    },
  });

  return user;
}

export async function getUserAccounts() {
  const user = await ensureUserExists();
  
  return db.account.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
}

export async function getDefaultAccount() {
  const user = await ensureUserExists();

  return db.account.findFirst({
    where: { userId: user.id, isDefault: true },
  });
}

export async function getAccountBalance(accountId: string) {
  const transactions = await db.transaction.findMany({
    where: { accountId },
  });

  let balance = 0;
  transactions.forEach((tx: any) => {
    if (tx.type === "income") {
      balance += tx.amount;
    } else {
      balance -= tx.amount;
    }
  });

  return balance;
}
