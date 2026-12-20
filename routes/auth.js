// const express = require('express');
// const bcrypt = require('bcrypt');
// const jwt = require('jsonwebtoken');
// const pool = require('../db');
// const { authenticateToken } = require('../middleware/auth');

// const router = express.Router();

// // POST /api/auth/register
// router.post('/register', async (req, res) => {
//   const { full_name, email, password, default_area, backup_type } = req.body;
//   if (!full_name || !email || !password || password.length < 6) {
//     return res.status(400).json({ error: 'Provide name, valid email, and password (min 6 chars).' });
//   }

//   try {
//     const normalizedEmail = email.trim().toLowerCase();
//     const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
//     if (existing.rows.length > 0) {
//       return res.status(409).json({ error: 'An account with this email already exists.' });
//     }

//     const passwordHash = await bcrypt.hash(password, 12);
//     const result = await pool.query(
//       `INSERT INTO users (full_name, email, password_hash, role, default_area, backup_type)
//        VALUES ($1, $2, $3, 'user', $4, $5)
//        RETURNING id, full_name, email, role, default_area, backup_type`,
//       [full_name.trim(), normalizedEmail, passwordHash, (default_area || '').trim(), (backup_type || 'None').trim()]
//     );

//     const user = result.rows[0];
//     const token = jwt.sign(
//       { id: user.id, email: user.email, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '24h' }
//     );

//     res.status(201).json({ token, user });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Registration failed.' });
//   }
// });

// // POST /api/auth/login
// router.post('/login', async (req, res) => {
//   const { email, password } = req.body;
//   if (!email || !password) {
//     return res.status(400).json({ error: 'Email and password are required.' });
//   }

//   try {
//     const result = await pool.query(
//       'SELECT id, full_name, email, password_hash, role, default_area, backup_type FROM users WHERE email = $1',
//       [email.trim().toLowerCase()]
//     );
//     const user = result.rows[0];
//     if (!user || !(await bcrypt.compare(password, user.password_hash))) {
//       return res.status(401).json({ error: 'Invalid email or password.' });
//     }

//     const token = jwt.sign(
//       { id: user.id, email: user.email, role: user.role },
//       process.env.JWT_SECRET,
//       { expiresIn: '24h' }
//     );

//     const { password_hash, ...safeUser } = user;
//     res.json({ token, user: safeUser });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Login failed.' });
//   }
// });

// // GET /api/auth/profile
// router.get('/profile', authenticateToken, async (req, res) => {
//   try {
//     const result = await pool.query(
//       'SELECT id, full_name, email, role, default_area, backup_type, created_at FROM users WHERE id = $1',
//       [req.user.id]
//     );
//     if (!result.rows[0]) return res.status(404).json({ error: 'User not found.' });
//     res.json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to load profile.' });
//   }
// });

// // PUT /api/auth/profile
// router.put('/profile', authenticateToken, async (req, res) => {
//   const { full_name, default_area, backup_type } = req.body;
//   try {
//     const result = await pool.query(
//       `UPDATE users
//        SET full_name = COALESCE(NULLIF($1, ''), full_name),
//            default_area = $2,
//            backup_type = $3
//        WHERE id = $4
//        RETURNING id, full_name, email, role, default_area, backup_type`,
//       [(full_name || '').trim(), (default_area || '').trim(), (backup_type || 'None').trim(), req.user.id]
//     );
//     res.json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to update profile.' });
//   }
// });

// module.exports = router;

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { full_name, email, password, default_area, backup_type } = req.body;
  if (!full_name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Provide name, valid email, and password (min 6 chars).' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, default_area, backup_type)
       VALUES ($1, $2, $3, 'user', $4, $5)
       RETURNING id, full_name, email, role, default_area, backup_type`,
      [full_name.trim(), normalizedEmail, passwordHash, (default_area || '').trim(), (backup_type || 'None').trim()]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, full_name, email, password_hash, role, default_area, backup_type FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const { password_hash, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// GET /api/auth/profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, full_name, email, role, default_area, backup_type, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// PUT /api/auth/profile
router.put('/profile', authenticateToken, async (req, res) => {
  const { full_name, default_area, backup_type } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users
       SET full_name = COALESCE(NULLIF($1, ''), full_name),
           default_area = $2,
           backup_type = $3
       WHERE id = $4
       RETURNING id, full_name, email, role, default_area, backup_type`,
      [(full_name || '').trim(), (default_area || '').trim(), (backup_type || 'None').trim(), req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

module.exports = router;