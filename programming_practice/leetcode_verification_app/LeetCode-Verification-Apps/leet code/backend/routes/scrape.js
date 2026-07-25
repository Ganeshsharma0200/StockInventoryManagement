const express = require('express');
const { fetchAllQuestionLinks } = require('../controllers/scrapeController');
const router = express.Router();

router.get('/questions', fetchAllQuestionLinks); // Endpoint to scrape question links

module.exports = router;
