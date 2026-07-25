import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("🚀 Starting comprehensive database test...\n");

  try {
    // 1. Create a test user
    console.log("📝 Creating test user...");
    const user = await db.user.upsert({
      where: { clerkId: "test-clerk-123" },
      update: {},
      create: {
        clerkId: "test-clerk-123",
        email: "testuser@example.com",
      },
    });
    console.log("✅ User created:", user);
    console.log("");

    // 2. Create test accounts
    console.log("📝 Creating test accounts...");
    const account1 = await db.account.create({
      data: {
        name: "My Checking Account",
        balance: 5000,
        isDefault: true,
        userId: user.id,
      },
    });
    console.log("✅ Account 1 created:", account1);

    const account2 = await db.account.create({
      data: {
        name: "Savings Account",
        balance: 15000,
        isDefault: false,
        userId: user.id,
      },
    });
    console.log("✅ Account 2 created:", account2);
    console.log("");

    // 3. POST/Create Transaction data
    console.log("📝 Creating test transactions...");
    const transactions = [
      {
        amount: 50.99,
        type: "expense",
        category: "Food & Dining",
        description: "Lunch at Pizza Palace",
        date: new Date("2024-12-17"),
        accountId: account1.id,
        isRecurring: false,
      },
      {
        amount: 5000,
        type: "income",
        category: "Salary",
        description: "Monthly Salary Deposit",
        date: new Date("2024-12-15"),
        accountId: account1.id,
        isRecurring: true,
        recurringFrequency: "monthly",
      },
      {
        amount: 120.5,
        type: "expense",
        category: "Utilities",
        description: "Electricity Bill",
        date: new Date("2024-12-10"),
        accountId: account1.id,
        isRecurring: true,
        recurringFrequency: "monthly",
      },
      {
        amount: 45.99,
        type: "expense",
        category: "Entertainment",
        description: "Netflix Subscription",
        date: new Date("2024-12-05"),
        accountId: account1.id,
        isRecurring: true,
        recurringFrequency: "monthly",
      },
      {
        amount: 200,
        type: "income",
        category: "Freelance",
        description: "Freelance Project Payment",
        date: new Date("2024-12-18"),
        accountId: account2.id,
        isRecurring: false,
      },
    ];

    const createdTransactions = [];
    for (const tx of transactions) {
      const transaction = await db.transaction.create({
        data: tx,
      });
      createdTransactions.push(transaction);
      console.log(`✅ Transaction created: ${tx.description} - $${tx.amount}`);
    }
    console.log("");

    // 4. POST/Create Budget data
    console.log("📝 Creating test budgets...");
    const currentMonth = new Date();
    const budget = await db.budget.upsert({
      where: {
        userId_month: {
          userId: user.id,
          month: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
        },
      },
      update: {},
      create: {
        userId: user.id,
        amount: 2000,
        month: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
      },
    });
    console.log("✅ Budget created:", budget);
    console.log("");

    // 5. POST/Create FinancialInsight data
    console.log("📝 Creating financial insights...");
    const insights = [
      {
        insight:
          "Your spending this month is 35% below your budget. Great job managing expenses!",
        month: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
      },
      {
        insight:
          "You have 3 recurring transactions totaling $166.49 per month. Consider reviewing them.",
        month: new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
      },
    ];

    for (const insight of insights) {
      const financialInsight = await db.financialInsight.upsert({
        where: {
          userId_month: {
            userId: user.id,
            month: insight.month,
          },
        },
        update: {},
        create: {
          ...insight,
          userId: user.id,
        },
      });
      console.log(`✅ Insight created: "${financialInsight.insight.substring(0, 50)}..."`);
    }
    console.log("");

    // 6. GET all data back and verify
    console.log("🔍 RETRIEVING ALL DATA FROM DATABASE...\n");

    console.log("📊 USER DATA:");
    const getUser = await db.user.findUnique({
      where: { id: user.id },
    });
    console.log(JSON.stringify(getUser, null, 2));
    console.log("");

    console.log("📊 ALL ACCOUNTS:");
    const getAccounts = await db.account.findMany({
      where: { userId: user.id },
    });
    console.log(JSON.stringify(getAccounts, null, 2));
    console.log("");

    console.log("📊 ALL TRANSACTIONS:");
    const getTransactions = await db.transaction.findMany({
      where: {
        account: {
          userId: user.id,
        },
      },
      include: { account: true },
    });
    console.log(JSON.stringify(getTransactions, null, 2));
    console.log("");

    console.log("📊 ALL BUDGETS:");
    const getBudgets = await db.budget.findMany({
      where: { userId: user.id },
    });
    console.log(JSON.stringify(getBudgets, null, 2));
    console.log("");

    console.log("📊 ALL FINANCIAL INSIGHTS:");
    const getInsights = await db.financialInsight.findMany({
      where: { userId: user.id },
    });
    console.log(JSON.stringify(getInsights, null, 2));
    console.log("");

    // Summary
    console.log("═══════════════════════════════════════════════════");
    console.log("✨ DATABASE TEST SUMMARY:");
    console.log("═══════════════════════════════════════════════════");
    console.log(`✅ Users: 1 (ID: ${user.id})`);
    console.log(`✅ Accounts: ${getAccounts.length}`);
    console.log(`✅ Transactions: ${getTransactions.length}`);
    console.log(`✅ Budgets: ${getBudgets.length}`);
    console.log(`✅ Financial Insights: ${getInsights.length}`);
    console.log("═══════════════════════════════════════════════════");
    console.log("✨ DATABASE CONNECTION AND DATA OPERATIONS SUCCESSFUL!");
    console.log("═══════════════════════════════════════════════════");
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
