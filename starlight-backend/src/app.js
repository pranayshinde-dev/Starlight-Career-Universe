
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const studentRoutes = require('./routes/student.routes');
const workflowRoutes = require('./routes/workflow.routes');
const mentorRoutes = require('./routes/mentor.routes');

const { notFound, errorHandler } = require('./middleware/error-handler');

const app = express();

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
}));

app.use(express.json({ limit: '20kb' }));

// API rate limiting
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false
}));

// Health routes
app.use('/api/health', healthRoutes);

// Authentication routes
app.use('/api/auth', authRoutes);



// Protected student routes
app.use('/api/students', studentRoutes);
app.use('/api/workflow', workflowRoutes);
app.use('/api/mentor', mentorRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;
