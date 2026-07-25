require('dotenv').config();
const { Pool } = require('@neondatabase/serverless');

// Create connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  console.log('Testing PostgreSQL connection...');
  
  try {
    // Try to connect
    const client = await pool.connect();
    console.log('✅ Successfully connected to PostgreSQL database');
    
    // Run a test query
    const result = await client.query('SELECT current_timestamp');
    console.log(`Current database time: ${result.rows[0].current_timestamp}`);
    
    // Check for existing tables
    const tables = await client.query(`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public'
    `);
    
    if (tables.rows.length > 0) {
      console.log('Existing tables in the database:');
      tables.rows.forEach(row => {
        console.log(`- ${row.tablename}`);
      });
    } else {
      console.log('No tables found in the database. You may need to run migrations.');
    }
    
    client.release();
  } catch (error) {
    console.error('❌ Failed to connect to PostgreSQL database');
    console.error('Error details:', error.message);
    console.error('\nPlease check:');
    console.error('1. Your database is running');
    console.error('2. Your DATABASE_URL in .env is correct');
    console.error('3. Network connectivity to your database server');
  } finally {
    await pool.end();
  }
}

testConnection();