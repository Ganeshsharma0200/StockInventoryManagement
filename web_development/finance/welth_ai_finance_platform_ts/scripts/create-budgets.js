const { PrismaClient } = require("@prisma/client");

const db = new PrismaClient();

async function main() {
  try {
    // Get or create a test user (same email we've been using)
    const user = await db.user.findFirst({
      where: { email: "test@example.com" },
    });

    if (!user) {
      console.log("❌ No user found. Please create transactions first.");
      return;
    }

    console.log(`✅ Found user: ${user.email}`);

    // Create budgets for current month
    const now = new Date();
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const budgets = [
      {
        userId: user.id,
        category: "Food & Dining",
        limit: 600,
        spent: 0,
        month: currentMonth,
      },
      {
        userId: user.id,
        category: "Shopping",
        limit: 400,
        spent: 0,
        month: currentMonth,
      },
      {
        userId: user.id,
        category: "Entertainment",
        limit: 300,
        spent: 0,
        month: currentMonth,
      },
      {
        userId: user.id,
        category: "Bills & Utilities",
        limit: 200,
        spent: 0,
        month: currentMonth,
      },
      {
        userId: user.id,
        category: "Transportation",
        limit: 500,
        spent: 0,
        month: currentMonth,
      },
    ];

    for (const budget of budgets) {
      const existing = await db.budget.findUnique({
        where: {
          userId_category_month: {
            userId: budget.userId,
            category: budget.category,
            month: budget.month,
          },
        },
      });

      if (!existing) {
        const created = await db.budget.create({ data: budget });
        console.log(`✅ Created budget: ${created.category} - $${created.limit}`);
      } else {
        console.log(`⏭️  Budget already exists: ${budget.category}`);
      }
    }

    console.log("\n✅ All budgets created successfully!");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await db.$disconnect();
  }
}

main();
