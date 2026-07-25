import { db } from "@/lib/db";

async function testConnection() {
  try {
    console.log("🔌 Testing database connection...");
    
    // Test connection by fetching users
    const userCount = await db.user.count();
    console.log(`✅ Connected to Supabase! Total users: ${userCount}`);

    // Create a test user if none exists
    let testUser = await db.user.findFirst({
      where: { email: "test@example.com" },
    });

    if (!testUser) {
      console.log("📝 Creating test user...");
      testUser = await db.user.create({
        data: {
          email: "test@example.com",
          clerkId: "test_clerk_id_123",
        },
      });
      console.log("✅ Test user created:", testUser);
    } else {
      console.log("✅ Test user already exists:", testUser);
    }

    // Create a test account
    console.log("\n📝 Creating test account...");
    const testAccount = await db.account.create({
      data: {
        name: "Test Savings Account",
        balance: 5000,
        userId: testUser.id,
        isDefault: true,
      },
    });
    console.log("✅ Test account created:", testAccount);

    // Create test transactions
    console.log("\n📝 Creating test transactions...");
    const transaction1 = await db.transaction.create({
      data: {
        amount: 100,
        type: "income",
        category: "Salary",
        description: "Monthly salary",
        date: new Date(),
        accountId: testAccount.id,
      },
    });
    console.log("✅ Transaction 1 created (income):", transaction1);

    const transaction2 = await db.transaction.create({
      data: {
        amount: 50,
        type: "expense",
        category: "Food",
        description: "Groceries",
        date: new Date(),
        accountId: testAccount.id,
      },
    });
    console.log("✅ Transaction 2 created (expense):", transaction2);

    // Retrieve all data
    console.log("\n🔍 Retrieving all data...");
    const allUsers = await db.user.findMany();
    console.log("📊 All users:", allUsers);

    const allAccounts = await db.account.findMany();
    console.log("📊 All accounts:", allAccounts);

    const allTransactions = await db.transaction.findMany();
    console.log("📊 All transactions:", allTransactions);

    console.log("\n✅ All tests passed! Data is being saved correctly.");
  } catch (error) {
    console.error("❌ Database error:", error);
    process.exit(1);
  }
}

testConnection();
