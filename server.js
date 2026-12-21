const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const outageRoutes = require('./routes/outages');
const guideRoutes = require('./routes/guides');
const adminRoutes = require('./routes/admin');

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  'https://captainbrace.github.io',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5501',
  'http://localhost:5500',
  'http://localhost:5501'
];

app.use(helmet());

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests without an Origin header (e.g. Postman)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS: ' + origin));
  },
  credentials: true
}));

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'GridWatch GH API'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/outages', outageRoutes);
app.use('/api/guides', guideRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Route not found.'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`GridWatch GH API running on port ${PORT}`);
  console.log('Allowed frontend origins:', allowedOrigins);
});
