
const express = require('express');
const router = express.Router();

const {
  getMyProfile,
  updateMyStandard
} = require('../controllers/student.controller');
const { authenticateStudent } = require('../middleware/auth.middleware');

// Protected student profile route
router.get('/me', authenticateStudent, getMyProfile);
router.put('/standard', authenticateStudent, updateMyStandard);

module.exports = router;
