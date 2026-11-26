const express = require('express');
const router = express.Router();
const { authenticateStudent } = require('../middleware/auth.middleware');
const { getMyWorkflow, saveMyWorkflow, saveActivity } = require('../controllers/workflow.controller');

router.use(authenticateStudent);
router.get('/me', getMyWorkflow);
router.put('/me', saveMyWorkflow);
router.post('/activity', saveActivity);

module.exports = router;
