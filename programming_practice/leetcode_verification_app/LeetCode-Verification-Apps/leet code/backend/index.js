// backend/index.js
const express = require('express');
const cors = require('cors');
const app = express();
const verifyRoute = require('./routes/verify');

app.use(cors());
app.use(express.json());
app.use('/api/verify', verifyRoute); // Mounting at /api/verify

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
