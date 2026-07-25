import { ensureUserExists } from "@/lib/auth-utils";
import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await ensureUserExists();

    const userAccounts = await db.account.findMany({
      where: { userId: user.id },
      select: { id: true },
    });

    const transactions = await db.transaction.findMany({
      where: {
        accountId: {
          in: userAccounts.map((a) => a.id),
        },
      },
      include: {
        account: true,
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    );
  }
}
