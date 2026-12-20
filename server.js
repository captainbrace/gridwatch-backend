// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// require('dotenv').config();

// const authRoutes = require('./routes/auth');
// const outageRoutes = require('./routes/outages');
// const guideRoutes = require('./routes/guides');
// const adminRoutes = require('./routes/admin');

// const app = express();

// app.use(helmet());

// // const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://127.0.0.1:5501,http://localhost:5501')
// //   .split(',')
// //   .map((o) => o.trim());

// // app.use(cors({
// //   origin(origin, callback) {
// //     if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
// //     return callback(new Error('Not allowed by CORS'));
// //   },
// //   credentials: true
// // }));

// app.use(cors({
//   origin: process.env.FRONTEND_ORIGIN ? process.env.FRONTEND_ORIGIN.split(',') : '*',
//   credentials: true
// }));
// app.use(express.json({ limit: '1mb' }));

// const pool = require('./db');

// app.get('/', (req, res) => {
//   res.json({
//     message: 'GridWatch GH backend is running!'
//   });
// });

// app.get('/api/test', (req, res) => {
//   res.json({
//     message: 'API connection successful!'
//   });
// });

// app.get('/api/health', async (_req, res) => {
//   try {
//     const result = await pool.query('SELECT NOW() AS db_time');
//     res.json({
//       status: 'ok',
//       service: 'GridWatch GH API',
//       database: 'connected',
//       db_time: result.rows[0].db_time
//     });
//   } catch (err) {
//     console.error('Database health check failed:', err.message);
//     res.status(500).json({ status: 'error', database: 'disconnected', error: err.message });
//   }
// });
// app.use('/api/auth', authRoutes);
// app.use('/api/outages', outageRoutes);
// app.use('/api/guides', guideRoutes);
// app.use('/api/admin', adminRoutes);

// app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`GridWatch GH API running on port ${PORT}`));

// pool.query('SELECT 1')
//   .then(() => console.log('PostgreSQL connected successfully'))
//   .catch((err) => console.error('PostgreSQL connection error:', err.message));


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
