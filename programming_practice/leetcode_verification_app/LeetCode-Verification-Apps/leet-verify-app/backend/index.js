const express = require('express');
const cors = require('cors');
const cron = require('node-cron');


const { router: verifyRouter, verifySubmissionsForAllUsers } = require('./routes/verify');

const app = express();

// Middlewares
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/verify', verifyRouter); // ✅ Now this is a router

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Cron job
cron.schedule('*/10 * * * *', async () => {
  try {
    console.log('⏰ Running auto-verification job...');
    await verifySubmissionsForAllUsers();
    console.log('✅ Auto-verification completed!');
  } catch (err) {
    console.error('❌ Error during auto-verification:', err);
  }
});

// Uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
