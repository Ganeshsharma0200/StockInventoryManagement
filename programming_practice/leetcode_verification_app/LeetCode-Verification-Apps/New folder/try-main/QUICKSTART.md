# DataInsight Platform Quick Start Guide

This guide will help you get the DataInsight platform up and running on your local machine as quickly as possible.

## Prerequisites

Before you begin, make sure you have:

1. **Node.js** (v18 or later) installed
2. **PostgreSQL** installed and running
3. Basic knowledge of terminal/command line operations

## Step 1: Set Up the Environment

1. Create a `.env` file in the root directory by copying the example:
   ```
   cp .env.example .env
   ```

2. Edit the `.env` file with your PostgreSQL credentials:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/database_name
   SESSION_SECRET=any_random_string_here
   ```

## Step 2: Install Dependencies

```bash
npm install
```

## Step 3: Initialize the Database

```bash
npm run db:push
```

This will create all necessary tables in your database.

## Step 4: Create a Test User

You can create a test user by running the following query in your PostgreSQL database:

```sql
INSERT INTO users (username, password, email, name, role, avatar)
VALUES (
  'testuser', 
  '$2b$10$ALQ2cSOE/MrWwCsCJXVE2uuD5fa8Gx0iWUAItr2FEHjnFO0CR1M4a', 
  'test@example.com', 
  'Test User', 
  'user', 
  ''
);
```

This creates a user with:
- Username: `testuser`
- Password: `password123`

## Step 5: Start the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
NODE_ENV=production node dist/index.js
```

## Step 6: Access the Application

Open your browser and navigate to:
```
http://localhost:5000
```

Log in with the test user credentials:
- Username: `testuser`
- Password: `password123`

## Testing Database Connection

To verify your database connection is working properly:

```bash
node scripts/test-db-connection.js
```

## Need More Details?

For more detailed instructions on hosting and advanced configuration, see the [LOCALHOST_GUIDE.md](LOCALHOST_GUIDE.md) file.