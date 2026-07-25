const { PrismaClient } = require('@prisma/client');

const db = new PrismaClient();

async function testPostAndGet() {
  try {
    console.log('🧪 Testing POST (Create) and GET (Retrieve) operations...\n');
    
    // ===== POST Operation 1: Create User & Account =====
    console.log('📮 POST Operation #1: Creating user with account and transactions...');
    const postUser1 = await db.user.create({
      data: {
        email: `posttest-${Date.now()}@example.com`,
        clerkId: `clerk_post_${Date.now()}`,
      }
    });
    console.log('✅ POST User:', postUser1.email);
    
    const postAccount1 = await db.account.create({
      data: {
        name: 'POST Test Account #1',
        balance: 10000,
        userId: postUser1.id,
      }
    });
    console.log('✅ POST Account:', postAccount1.name, '- Balance:', postAccount1.balance);
    
    // ===== POST Operation 2: Add multiple transactions =====
    console.log('\n📮 POST Operation #2: Creating multiple transactions...');
    const transactions = [];
    
    for (let i = 1; i <= 3; i++) {
      const txn = await db.transaction.create({
        data: {
          amount: 100 * i,
          type: i % 2 === 0 ? 'expense' : 'income',
          category: i % 2 === 0 ? 'Entertainment' : 'Freelance',
          description: `Test transaction #${i}`,
          date: new Date(),
          accountId: postAccount1.id,
        }
      });
      transactions.push(txn);
      console.log(`✅ POST Transaction #${i}: ${txn.type} - $${txn.amount} - ${txn.category}`);
    }
    
    // ===== GET Operation 1: Retrieve specific user =====
    console.log('\n📥 GET Operation #1: Retrieving specific user...');
    const getUser = await db.user.findUnique({
      where: { id: postUser1.id },
      include: { accounts: true }
    });
    console.log('✅ GET User:', getUser?.email);
    console.log('   Accounts associated:', getUser?.accounts?.length || 0);
    
    // ===== GET Operation 2: Retrieve account with transactions =====
    console.log('\n📥 GET Operation #2: Retrieving account with all transactions...');
    const getAccount = await db.account.findUnique({
      where: { id: postAccount1.id },
      include: { transactions: true, user: true }
    });
    console.log('✅ GET Account:', getAccount?.name);
    console.log('   Balance:', getAccount?.balance);
    console.log('   Owner:', getAccount?.user?.email);
    console.log('   Total transactions:', getAccount?.transactions?.length || 0);
    
    if (getAccount?.transactions) {
      console.log('   Transaction details:');
      getAccount.transactions.forEach((t, i) => {
        console.log(`     ${i + 1}. ${t.type.toUpperCase()} - $${t.amount} - ${t.category}`);
      });
    }
    
    // ===== GET Operation 3: Get all users with full data =====
    console.log('\n📥 GET Operation #3: Retrieving all users with complete data...');
    const allUsers = await db.user.findMany({
      include: {
        accounts: {
          include: {
            transactions: true
          }
        }
      }
    });
    
    console.log(`✅ GET All Users: ${allUsers.length} user(s) found`);
    allUsers.forEach((u, i) => {
      console.log(`\n   User ${i + 1}: ${u.email}`);
      console.log(`   Accounts: ${u.accounts?.length || 0}`);
      u.accounts?.forEach((acc, j) => {
        console.log(`     Account ${j + 1}: ${acc.name} - $${acc.balance}`);
        console.log(`     Transactions: ${acc.transactions?.length || 0}`);
      });
    });
    
    // ===== GET Operation 4: Get transactions by type =====
    console.log('\n📥 GET Operation #4: Retrieving transactions by type...');
    const incomeTransactions = await db.transaction.findMany({
      where: { type: 'income' },
      include: { account: true }
    });
    console.log(`✅ GET Income transactions: ${incomeTransactions.length} found`);
    incomeTransactions.forEach((t, i) => {
      console.log(`   ${i + 1}. $${t.amount} - ${t.category} (${t.account?.name})`);
    });
    
    const expenseTransactions = await db.transaction.findMany({
      where: { type: 'expense' },
      include: { account: true }
    });
    console.log(`\n✅ GET Expense transactions: ${expenseTransactions.length} found`);
    expenseTransactions.forEach((t, i) => {
      console.log(`   ${i + 1}. $${t.amount} - ${t.category} (${t.account?.name})`);
    });
    
    // ===== Summary =====
    console.log('\n\n✅✅✅ POST and GET test completed successfully! ✅✅✅');
    console.log('\n📊 Final Summary:');
    console.log(`   Total Users Created (POST): ${allUsers.length}`);
    console.log(`   Total Accounts Created (POST): ${allUsers.reduce((sum, u) => sum + (u.accounts?.length || 0), 0)}`);
    console.log(`   Total Transactions Created (POST): ${allUsers.reduce((sum, u) => sum + (u.accounts?.reduce((acc, a) => acc + (a.transactions?.length || 0), 0) || 0), 0)}`);
    console.log(`   Income Transactions Retrieved (GET): ${incomeTransactions.length}`);
    console.log(`   Expense Transactions Retrieved (GET): ${expenseTransactions.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.code) console.error('   Code:', error.code);
    if (error.meta) console.error('   Details:', error.meta);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

testPostAndGet();
