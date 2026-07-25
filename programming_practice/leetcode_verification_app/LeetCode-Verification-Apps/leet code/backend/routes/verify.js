const express = require('express');
const { verifySubmission } = require('../controllers/verifyController');
const router = express.Router();

router.get('/:userId', verifySubmission); // Endpoint to verify user tasks

module.exports = router;
