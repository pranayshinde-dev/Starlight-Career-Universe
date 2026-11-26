const express = require('express');
const rateLimit = require('express-rate-limit');
const { authenticateStudent } = require('../middleware/auth.middleware');
const { chatWithNova } = require('../controllers/mentor.controller');

const router = express.Router();
const mentorLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'You have reached the short-term chat limit. Please take a moment and try again.' }
});

router.post('/chat', authenticateStudent, mentorLimiter, chatWithNova);

module.exports = router;
