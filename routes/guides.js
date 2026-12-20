// const express = require('express');
// const pool = require('../db');
// const { authenticateToken, requireAdmin } = require('../middleware/auth');

// const router = express.Router();

// // GET /api/guides
// router.get('/', async (_req, res) => {
//   try {
//     const result = await pool.query('SELECT id, title, category, content, created_at FROM guides ORDER BY created_at DESC');
//     res.json(result.rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to load guides.' });
//   }
// });

// // POST /api/guides (Admin only)
// router.post('/', authenticateToken, requireAdmin, async (req, res) => {
//   const { title, category, content } = req.body;
//   if (!title || !category || !content) {
//     return res.status(400).json({ error: 'Title, category, and content are required.' });
//   }
//   try {
//     const result = await pool.query(
//       `INSERT INTO guides (author_id, title, category, content)
//        VALUES ($1, $2, $3, $4) RETURNING *`,
//       [req.user.id, title.trim(), category.trim(), content.trim()]
//     );
//     res.status(201).json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to create guide.' });
//   }
// });

// module.exports = router;



const express = require('express');
const pool = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/guides
router.get('/', async (_req, res) => {
  try {
    const result = await pool.query('SELECT id, title, category, content, created_at FROM guides ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load guides.' });
  }
});

// POST /api/guides (Admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { title, category, content } = req.body;
  if (!title || !category || !content) {
    return res.status(400).json({ error: 'Title, category, and content are required.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO guides (author_id, title, category, content)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user.id, title.trim(), category.trim(), content.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create guide.' });
  }
});

module.exports = router;