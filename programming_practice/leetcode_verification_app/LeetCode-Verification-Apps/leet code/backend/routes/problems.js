const express = require('express');
const router = express.Router();
const { fetchQuestionLinks } = require('../scraper/fetchWebsiteLinks');

router.get('/', async (req, res) => {
  try {
    const questions = await fetchQuestionLinks();
    res.json(questions);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

module.exports = router;
