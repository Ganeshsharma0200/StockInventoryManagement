# DataInsight Platform - Local Hosting Guide

This guide will walk you through how to download and host the DataInsight platform on your local server.

## Step 1: Download the Project

1. Go to your Replit project dashboard
2. Click on the three dots (...) in the top-right corner
3. Select "Download as ZIP" 
4. Save the ZIP file to your computer
5. Extract the ZIP file to a folder on your computer

## Step 2: Set Up the Environment

1. Install Node.js (version 18 or later) from [nodejs.org](https://nodejs.org/)
2. Open a terminal/command prompt and navigate to the extracted project folder
3. Install dependencies:
   ```bash
   npm install
   ```

## Step 3: Set Up the Database

1. Install PostgreSQL from [postgresql.org](https://www.postgresql.org/download/)
2. Create a new database for the application
3. Create a `.env` file in the root directory with the following content:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/database_name
   ```
   Replace `username`, `password`, and `database_name` with your PostgreSQL credentials

## Step 4: Initialize the Database

1. Run the database migration to create tables:
   ```bash
   npm run db:push
   ```
2. Create a test user (optional):
   ```sql
   INSERT INTO users (username, password, email, name, role, avatar)
   VALUES ('testuser', 'your_hashed_password', 'test@example.com', 'Test User', 'user', '');
   ```
   Note: Use bcrypt to hash the password: `const bcrypt = require('bcryptjs'); bcrypt.hashSync('your_password', 10);`

## Step 5: Development Mode

To run the application in development mode:

```bash
npm run dev
```

This will start the server at http://localhost:5000

## Step 6: Production Build

To create a production build:

1. Build the application:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   NODE_ENV=production node dist/index.js
   ```

## Step 7: Hosting Options

### Option 1: Local Server (Node.js)

The simplest way to host on your local network:

1. Build the application as described in Step 6
2. Start the production server with:
   ```bash
   NODE_ENV=production node dist/index.js
   ```
3. Access the application at http://localhost:5000

### Option 2: Using PM2 (for better process management)

1. Install PM2 globally:
   ```bash
   npm install -g pm2
   ```
2. Start the application with PM2:
   ```bash
   pm2 start dist/index.js --name "datainsight"
   ```
3. Configure PM2 to start on system boot:
   ```bash
   pm2 startup
   pm2 save
   ```

### Option 3: Using Nginx as a Reverse Proxy

For a more production-ready setup:

1. Install Nginx
2. Configure Nginx to proxy requests to your Node.js application:
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
3. Restart Nginx and start your Node.js application

## Troubleshooting

### Database Connection Issues
- Check that PostgreSQL is running
- Verify your DATABASE_URL in the .env file is correct
- Ensure PostgreSQL is accepting connections on the specified port

### Application Not Starting
- Check for errors in the console
- Verify that all dependencies were installed correctly
- Make sure the required ports (5000 by default) are not already in use

### Login Issues
- Verify that the user exists in the database
- Check if the password is correctly hashed with bcrypt

## Need Help?

If you encounter any issues while setting up or running the application, refer to the documentation in the project repository or seek help from the development community.