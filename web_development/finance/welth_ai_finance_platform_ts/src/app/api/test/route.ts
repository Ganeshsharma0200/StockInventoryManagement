import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    console.log("🔍 GET /api/test - Fetching test data...");

    // Get all users
    const users = await db.user.findMany();
    console.log(`Found ${users.length} users`);

    // Get all accounts with their transactions
    const accounts = await db.account.findMany({
      include: {
        transactions: true,
        user: true,
      },
    });
    console.log(`Found ${accounts.length} accounts`);

    // Get all transactions
    const transactions = await db.transaction.findMany();
    console.log(`Found ${transactions.length} transactions`);

    return NextResponse.json({
      success: true,
      message: "✅ Database connected successfully!",
      data: {
        users,
        accounts,
        transactions,
        summary: {
          totalUsers: users.length,
          totalAccounts: accounts.length,
          totalTransactions: transactions.length,
        },
      },
    });
  } catch (error) {
    console.error("❌ GET error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    console.log("📝 POST /api/test - Creating test data...");

    const body = await req.json();

    // Create test user
    let user = await db.user.findFirst({
      where: { email: body.email || "test-data@example.com" },
    });

    if (!user) {
      user = await db.user.create({
        data: {
          email: body.email || `test-${Date.now()}@example.com`,
          clerkId: `clerk_${Date.now()}`,
        },
      });
      console.log("✅ User created:", user);
    } else {
      console.log("⚠️ User already exists:", user);
    }

    // Create test account
    const account = await db.account.create({
      data: {
        name: body.accountName || "Test Account",
        balance: body.balance || 1000,
        userId: user.id,
        isDefault: true,
      },
    });
    console.log("✅ Account created:", account);

    // Create test transactions
    const transactions = [];
    const incomeTransaction = await db.transaction.create({
      data: {
        amount: body.incomeAmount || 500,
        type: "income",
        category: body.incomeCategory || "Salary",
        description: body.incomeDescription || "Test income",
        date: new Date(),
        accountId: account.id,
      },
    });
    transactions.push(incomeTransaction);
    console.log("✅ Income transaction created:", incomeTransaction);

    const expenseTransaction = await db.transaction.create({
      data: {
        amount: body.expenseAmount || 100,
        type: "expense",
        category: body.expenseCategory || "Food",
        description: body.expenseDescription || "Test expense",
        date: new Date(),
        accountId: account.id,
      },
    });
    transactions.push(expenseTransaction);
    console.log("✅ Expense transaction created:", expenseTransaction);

    return NextResponse.json({
      success: true,
      message: "✅ Dummy data created successfully!",
      data: {
        user,
        account,
        transactions,
      },
    });
  } catch (error) {
    console.error("❌ POST error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
