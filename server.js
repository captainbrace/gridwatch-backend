
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');
const authRoutes = require('./routes/auth');
const outageRoutes = require('./routes/outages');
const guideRoutes = require('./routes/guides');
const adminRoutes = require('./routes/admin');

const app = express();

// Allow any frontend origin with the link to access the API
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Parse incoming JSON bodies
app.use(express.json());

// Health check route (verifies API + PostgreSQL connection)
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      status: 'ok',
      message: 'GridWatch GH API is running',
      dbTime: result.rows[0].now
    });
  } catch (err) {
    console.error('Database health check failed:', err.message);
    res.status(500).json({ status: 'error', error: 'Database connection failed' });
  }
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/outages', outageRoutes);
app.use('/api/guides', guideRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack || err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Listen on 0.0.0.0 so Render / other devices on the network can reach it
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`GridWatch GH API running on port ${PORT}`);
});