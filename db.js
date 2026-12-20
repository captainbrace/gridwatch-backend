// const { Pool } = require('pg');
// const path = require('path');
// require('dotenv').config({ path: path.join(__dirname, '.env') });

// if (!process.env.DATABASE_URL) {
//   throw new Error('DATABASE_URL environment variable is missing.');
// }

// const isProduction = process.env.NODE_ENV === 'production';

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   ssl: isProduction ? { rejectUnauthorized: false } : false,
//   max: 10,
//   idleTimeoutMillis: 30000,
//   connectionTimeoutMillis: 10000
// });

// pool.on('error', (err) => {
//   console.error('Unexpected PostgreSQL client error:', err.message);
// });

// module.exports = pool;
///////////////////////////////////////////////////////////////////
// const { Pool } = require('pg');
// require('dotenv').config();

// if (!process.env.DATABASE_URL) {
//   throw new Error('DATABASE_URL environment variable is missing.');
// }

// const isProduction = process.env.NODE_ENV === 'production';

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   ssl: isProduction ? { rejectUnauthorized: false } : false,
//   max: 10,
//   idleTimeoutMillis: 30000,
//   connectionTimeoutMillis: 10000
// });

// pool.on('error', (err) => {
//   console.error('Unexpected PostgreSQL client error:', err.message);
// });

// module.exports = pool;



const { Pool } = require('pg');
const path = require('path');

// Load environment variables from the backend folder
require('dotenv').config({
  path: path.join(__dirname, '.env')
});

// Check database URL
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is missing.');
}

const isProduction = process.env.NODE_ENV === 'production';

// Create PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  ssl: isProduction
    ? { rejectUnauthorized: false }
    : false,

  max: 10,
  idleTimeoutMillis: 30000,
  keepAlive: true,
  connectionTimeoutMillis: 15000
});

// Handle unexpected database errors
pool.on('error', (err) => {
  console.error('PostgreSQL error:', err.message);
});

// Test database connection
pool.query('SELECT NOW()')
  .then(() => {
    console.log('PostgreSQL database connected successfully!');
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });

module.exports = pool;
