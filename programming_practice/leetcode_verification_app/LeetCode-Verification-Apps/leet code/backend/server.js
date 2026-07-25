const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();  // Load environment variables

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());  // Parse JSON bodies

// Dummy data routes
app.get('/api/students', (req, res) => {
  const students = [
    { id: 1, name: "priyanshu kumar" },
    { id: 2, name: "Rajat gupta" },
    { id: 3, name: "Abhishek singh" },
    { id: 4, name: "Chirag singh" }
  ];
  res.json(students);
});

app.get('/api/problems', (req, res) => {
  const problems = [
    { id: 1, title: "Find K Closest Elements", platform: "LeetCode", url: "https://leetcode.com/problems/find-k-closest-elements" },
    { id: 2, title: "K Closest Points to Origin", platform: "LeetCode", url: "https://leetcode.com/problems/k-closest-points-to-origin" },
    { id: 3, title: "Array Implementation", platform: "GeeksForGeeks", url: "https://practice.geeksforgeeks.org/problems/array-implementation" }
  ];
  res.json(problems);
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch((err) => console.log(err));

// Start server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
