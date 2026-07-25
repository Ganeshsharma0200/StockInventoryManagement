const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
  const students = [
    { id: 1, name: "priyanshu kumar" },
    { id: 2, name: "Rajat gupta" },
    { id: 3, name: "Abhishek singh" },
    { id: 4, name: "Chirag singh" }
  ];
  res.json(students);
});

module.exports = router;
