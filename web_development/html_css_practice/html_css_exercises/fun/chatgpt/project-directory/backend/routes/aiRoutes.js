const express = require('express');
const router = express.Router();
const { getAIResponse } = require('../controllers/aiController');

router.post('/generate', getAIResponse); // Ensure this is the right path

module.exports = router;
