const { PrismaClient } = require('@prisma/client');

const db = new PrismaClient();

async function testDB() {
  try {
    console.log('🔌 Testing Supabase connection...\n');
    
    // Test connection
    const userCount = await db.user.count();
    console.log('✅ Connected to Supabase! Total users:', userCount);
    
    // Create dummy user
    console.log('\n📝 Creating dummy user...');
    const dummyEmail = `dummy-${Date.now()}@example.com`;
    const user = await db.user.create({
      data: {
        email: dummyEmail,
        clerkId: `clerk_${Date.now()}`,
      }
    });
    console.log('✅ User created:');
    console.log('   ID:', user.id);
    console.log('   Email:', user.email);
    console.log('   Created at:', user.createdAt);
    
    // Create dummy account
    console.log('\n📝 Creating dummy account...');
    const account = await db.account.create({
      data: {
        name: 'Test Checking Account',
        balance: 5000.50,
        userId: user.id,
        isDefault: true,
      }
    });
    console.log('✅ Account created:');
    console.log('   ID:', account.id);
    console.log('   Name:', account.name);
    console.log('   Balance:', account.balance);
    
    // Create income transaction
    console.log('\n📝 Creating income transaction...');
    const income = await db.transaction.create({
      data: {
        amount: 2500.00,
        type: 'income',
        category: 'Salary',
        description: 'Monthly salary payment',
        date: new Date(),
        accountId: account.id,
      }
    });
    console.log('✅ Income transaction created:');
    console.log('   ID:', income.id);
    console.log('   Type:', income.type);
    console.log('   Amount:', income.amount);
    console.log('   Category:', income.category);
    
    // Create expense transaction
    console.log('\n📝 Creating expense transaction...');
    const expense = await db.transaction.create({
      data: {
        amount: 150.00,
        type: 'expense',
        category: 'Groceries',
        description: 'Weekly grocery shopping',
        date: new Date(),
        accountId: account.id,
      }
    });
    console.log('✅ Expense transaction created:');
    console.log('   ID:', expense.id);
    console.log('   Type:', expense.type);
    console.log('   Amount:', expense.amount);
    console.log('   Category:', expense.category);
    
    // Retrieve all data
    console.log('\n🔍 Retrieving all data from Supabase...\n');
    
    const allUsers = await db.user.findMany();
    console.log('📊 Total users in database:', allUsers.length);
    allUsers.forEach((u, i) => {
      console.log(`   ${i + 1}. ${u.email} (ID: ${u.id})`);
    });
    
    const allAccounts = await db.account.findMany();
    console.log('\n📊 Total accounts in database:', allAccounts.length);
    allAccounts.forEach((a, i) => {
      console.log(`   ${i + 1}. ${a.name} - Balance: $${a.balance} (ID: ${a.id})`);
    });
    
    const allTransactions = await db.transaction.findMany();
    console.log('\n📊 Total transactions in database:', allTransactions.length);
    allTransactions.forEach((t, i) => {
      console.log(`   ${i + 1}. ${t.type.toUpperCase()} - $${t.amount} - ${t.category} (ID: ${t.id})`);
    });
    
    console.log('\n✅✅✅ Database test completed successfully! ✅✅✅');
    console.log('\n📌 Summary:');
    console.log('   ✓ Connection to Supabase: WORKING');
    console.log('   ✓ Creating users: WORKING');
    console.log('   ✓ Creating accounts: WORKING');
    console.log('   ✓ Creating transactions: WORKING');
    console.log('   ✓ Retrieving data: WORKING');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database Error:', error.message);
    if (error.code) console.error('   Code:', error.code);
    if (error.meta) console.error('   Details:', error.meta);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

testDB();
