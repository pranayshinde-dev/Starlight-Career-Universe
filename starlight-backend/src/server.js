require('dotenv').config();

const app = require('./app');
const { validateEnv } = require('./config/env');
const { pool } = require('./config/database');

const port = Number(process.env.PORT || 5000);

async function start() {
  try {
    validateEnv();
    // Verify DB connectivity before reporting the API as ready.
    const connection = await pool.getConnection();
    connection.release();

    app.listen(port, () => {
      console.log(`Starlight API listening at http://localhost:${port}`);
      console.log(`Health: http://localhost:${port}/api/health`);
      console.log(`Database health: http://localhost:${port}/api/health/db`);
    });
  } catch (error) {
    console.error('Could not start Starlight API:', error.message);
    process.exit(1);
  }
}

start();

async function shutdown() {
  console.log('Shutting down Starlight API...');
  await pool.end();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
