require('dotenv').config();

const express = require('express');
const cors = require('cors');
const internalRoutes = require('./routes/internal');
const externalRoutes = require('./routes/external');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

// Body parser with 1mb limit
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount routes
app.use('/api/internal', internalRoutes);
app.use('/api/external', externalRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`TempSecret backend running on port ${PORT}`);
});

module.exports = app;
