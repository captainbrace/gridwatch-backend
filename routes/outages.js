// const express = require('express');
// const pool = require('../db');
// const { authenticateToken, optionalAuth } = require('../middleware/auth');

// const router = express.Router();

// // GET /api/outages?city=&suburb=&status=
// router.get('/', optionalAuth, async (req, res) => {
//   const { city, suburb, status } = req.query;
//   const conditions = [];
//   const params = [];

//   if (city) {
//     params.push(`%${city.trim()}%`);
//     conditions.push(`o.city ILIKE $${params.length}`);
//   }
//   if (suburb) {
//     params.push(`%${suburb.trim()}%`);
//     conditions.push(`o.suburb ILIKE $${params.length}`);
//   }
//   if (status) {
//     params.push(status.trim());
//     conditions.push(`o.status = $${params.length}`);
//   }

//   const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
//   const viewerId = req.user ? req.user.id : -1;
//   params.push(viewerId);
//   const viewerParam = `$${params.length}`;

//   try {
//     const result = await pool.query(
//       `SELECT o.*,
//               u.full_name AS reporter_name,
//               COUNT(DISTINCT oc.id)::int AS confirmations,
//               COUNT(DISTINCT c.id)::int AS comment_count,
//               EXISTS (
//                 SELECT 1 FROM outage_confirmations oc2
//                 WHERE oc2.outage_id = o.id AND oc2.user_id = ${viewerParam}
//               ) AS user_confirmed
//        FROM outages o
//        JOIN users u ON u.id = o.user_id
//        LEFT JOIN outage_confirmations oc ON oc.outage_id = o.id
//        LEFT JOIN comments c ON c.outage_id = o.id
//        ${whereClause}
//        GROUP BY o.id, u.full_name
//        ORDER BY o.created_at DESC`,
//       params
//     );
//     res.json(result.rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Failed to load outages.' });
//   }
// });

// // POST /api/outages
// router.post('/', authenticateToken, async (req, res) => {
//   const { city, suburb, status, description } = req.body;
//   const allowedStatuses = ['Active Outage', 'Low Voltage', 'Restored'];
//   if (!city || !suburb || !allowedStatuses.includes(status)) {
//     return res.status(400).json({ error: 'City, suburb, and valid status are required.' });
//   }

//   try {
//     const result = await pool.query(
//       `INSERT INTO outages (user_id, city, suburb, status, description, resolved_at)
//        VALUES ($1, $2, $3, $4, $5, $6)
//        RETURNING *`,
//       [
//         req.user.id,
//         city.trim(),
//         suburb.trim(),
//         status,
//         (description || '').trim(),
//         status === 'Restored' ? new Date() : null
//       ]
//     );
//     res.status(201).json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to create outage report.' });
//   }
// });

// // PATCH /api/outages/:id/resolve
// router.patch('/:id/resolve', authenticateToken, async (req, res) => {
//   try {
//     const check = await pool.query('SELECT user_id FROM outages WHERE id = $1', [req.params.id]);
//     if (!check.rows[0]) return res.status(404).json({ error: 'Outage not found.' });
//     if (check.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
//       return res.status(403).json({ error: 'Not authorized to update this report.' });
//     }

//     const result = await pool.query(
//       `UPDATE outages SET status = 'Restored', resolved_at = NOW() WHERE id = $1 RETURNING *`,
//       [req.params.id]
//     );
//     res.json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to update outage.' });
//   }
// });

// // DELETE /api/outages/:id
// router.delete('/:id', authenticateToken, async (req, res) => {
//   try {
//     const check = await pool.query('SELECT user_id FROM outages WHERE id = $1', [req.params.id]);
//     if (!check.rows[0]) return res.status(404).json({ error: 'Outage not found.' });
//     if (check.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
//       return res.status(403).json({ error: 'Not authorized to delete this report.' });
//     }
//     await pool.query('DELETE FROM outages WHERE id = $1', [req.params.id]);
//     res.json({ message: 'Outage deleted.' });
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to delete outage.' });
//   }
// });

// // POST /api/outages/:id/confirm (Toggle)
// router.post('/:id/confirm', authenticateToken, async (req, res) => {
//   try {
//     const existing = await pool.query(
//       'SELECT id FROM outage_confirmations WHERE outage_id = $1 AND user_id = $2',
//       [req.params.id, req.user.id]
//     );
//     let confirmed = false;
//     if (existing.rows.length > 0) {
//       await pool.query('DELETE FROM outage_confirmations WHERE id = $1', [existing.rows[0].id]);
//     } else {
//       await pool.query(
//         'INSERT INTO outage_confirmations (outage_id, user_id) VALUES ($1, $2)',
//         [req.params.id, req.user.id]
//       );
//       confirmed = true;
//     }
//     const countRes = await pool.query(
//       'SELECT COUNT(*)::int AS count FROM outage_confirmations WHERE outage_id = $1',
//       [req.params.id]
//     );
//     res.json({ confirmed, confirmations: countRes.rows[0].count });
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to toggle confirmation.' });
//   }
// });

// // GET /api/outages/:id/comments
// router.get('/:id/comments', async (req, res) => {
//   try {
//     const result = await pool.query(
//       `SELECT c.id, c.body, c.created_at, u.full_name AS author_name
//        FROM comments c
//        JOIN users u ON u.id = c.user_id
//        WHERE c.outage_id = $1
//        ORDER BY c.created_at ASC`,
//       [req.params.id]
//     );
//     res.json(result.rows);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to load comments.' });
//   }
// });

// // POST /api/outages/:id/comments
// router.post('/:id/comments', authenticateToken, async (req, res) => {
//   const { body } = req.body;
//   if (!body || !body.trim()) {
//     return res.status(400).json({ error: 'Comment text is required.' });
//   }
//   try {
//     const result = await pool.query(
//       `INSERT INTO comments (outage_id, user_id, body)
//        VALUES ($1, $2, $3)
//        RETURNING id, body, created_at`,
//       [req.params.id, req.user.id, body.trim()]
//     );
//     res.status(201).json(result.rows[0]);
//   } catch (err) {
//     res.status(500).json({ error: 'Failed to post comment.' });
//   }
// });

// module.exports = router;



const express = require('express');
const pool = require('../db');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/outages?city=&suburb=&status=
router.get('/', optionalAuth, async (req, res) => {
  const { city, suburb, status } = req.query;
  const conditions = [];
  const params = [];

  if (city) {
    params.push(`%${city.trim()}%`);
    conditions.push(`o.city ILIKE $${params.length}`);
  }
  if (suburb) {
    params.push(`%${suburb.trim()}%`);
    conditions.push(`o.suburb ILIKE $${params.length}`);
  }
  if (status) {
    params.push(status.trim());
    conditions.push(`o.status = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const viewerId = req.user ? req.user.id : -1;
  params.push(viewerId);
  const viewerParam = `$${params.length}`;

  try {
    const result = await pool.query(
      `SELECT o.*,
              u.full_name AS reporter_name,
              COUNT(DISTINCT oc.id)::int AS confirmations,
              COUNT(DISTINCT c.id)::int AS comment_count,
              EXISTS (
                SELECT 1 FROM outage_confirmations oc2
                WHERE oc2.outage_id = o.id AND oc2.user_id = ${viewerParam}
              ) AS user_confirmed
       FROM outages o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN outage_confirmations oc ON oc.outage_id = o.id
       LEFT JOIN comments c ON c.outage_id = o.id
       ${whereClause}
       GROUP BY o.id, u.full_name
       ORDER BY o.created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load outages.' });
  }
});

// POST /api/outages
router.post('/', authenticateToken, async (req, res) => {
  const { city, suburb, status, description } = req.body;
  const allowedStatuses = ['Active Outage', 'Low Voltage', 'Restored'];
  if (!city || !suburb || !allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'City, suburb, and valid status are required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO outages (user_id, city, suburb, status, description, resolved_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.user.id,
        city.trim(),
        suburb.trim(),
        status,
        (description || '').trim(),
        status === 'Restored' ? new Date() : null
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create outage report.' });
  }
});

// PATCH /api/outages/:id/resolve
router.patch('/:id/resolve', authenticateToken, async (req, res) => {
  try {
    const check = await pool.query('SELECT user_id FROM outages WHERE id = $1', [req.params.id]);
    if (!check.rows[0]) return res.status(404).json({ error: 'Outage not found.' });
    if (check.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this report.' });
    }

    const result = await pool.query(
      `UPDATE outages SET status = 'Restored', resolved_at = NOW() WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update outage.' });
  }
});

// DELETE /api/outages/:id
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const check = await pool.query('SELECT user_id FROM outages WHERE id = $1', [req.params.id]);
    if (!check.rows[0]) return res.status(404).json({ error: 'Outage not found.' });
    if (check.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this report.' });
    }
    await pool.query('DELETE FROM outages WHERE id = $1', [req.params.id]);
    res.json({ message: 'Outage deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete outage.' });
  }
});

// POST /api/outages/:id/confirm (Toggle)
router.post('/:id/confirm', authenticateToken, async (req, res) => {
  try {
    const existing = await pool.query(
      'SELECT id FROM outage_confirmations WHERE outage_id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    let confirmed = false;
    if (existing.rows.length > 0) {
      await pool.query('DELETE FROM outage_confirmations WHERE id = $1', [existing.rows[0].id]);
    } else {
      await pool.query(
        'INSERT INTO outage_confirmations (outage_id, user_id) VALUES ($1, $2)',
        [req.params.id, req.user.id]
      );
      confirmed = true;
    }
    const countRes = await pool.query(
      'SELECT COUNT(*)::int AS count FROM outage_confirmations WHERE outage_id = $1',
      [req.params.id]
    );
    res.json({ confirmed, confirmations: countRes.rows[0].count });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle confirmation.' });
  }
});

// GET /api/outages/:id/comments
router.get('/:id/comments', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.id, c.body, c.created_at, u.full_name AS author_name
       FROM comments c
       JOIN users u ON u.id = c.user_id
       WHERE c.outage_id = $1
       ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load comments.' });
  }
});

// POST /api/outages/:id/comments
router.post('/:id/comments', authenticateToken, async (req, res) => {
  const { body } = req.body;
  if (!body || !body.trim()) {
    return res.status(400).json({ error: 'Comment text is required.' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO comments (outage_id, user_id, body)
       VALUES ($1, $2, $3)
       RETURNING id, body, created_at`,
      [req.params.id, req.user.id, body.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to post comment.' });
  }
});

module.exports = router;