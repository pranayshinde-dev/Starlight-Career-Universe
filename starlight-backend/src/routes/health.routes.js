const express = require('express');
const { checkDatabaseConnection } = require('../config/database');

const router = express.Router();

console.log('HEALTH ROUTES LOADED - DB ROUTE VERSION');

router.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'starlight-api',
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

router.get('/db', async (_req, res, next) => {
  console.log('DATABASE HEALTH ROUTE HIT');

  try {
    const connected = await checkDatabaseConnection();
    res.status(200).json({ success: true, database: 'connected' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
