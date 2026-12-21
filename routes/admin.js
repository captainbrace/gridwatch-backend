const express = require('express');
const pool = require('../db');
const { authenticateToken, requireAdmin, requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken, requireAdmin);

// GET /api/admin/metrics
router.get('/metrics', async (_req, res) => {
  try {
    const totals = await pool.query(`
      SELECT
        COUNT(*)::int AS total_reports,
        COUNT(*) FILTER (WHERE status = 'Active Outage')::int AS active_outages,
        COUNT(*) FILTER (WHERE status = 'Low Voltage')::int AS low_voltage,
        COUNT(*) FILTER (WHERE is_verified = TRUE)::int AS verified_reports,
        ROUND(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600)::numeric, 1) AS avg_restore_hours
      FROM outages
    `);

    const topSuburbs = await pool.query(`
      SELECT suburb, city, COUNT(*)::int AS report_count
      FROM outages
      GROUP BY suburb, city
      ORDER BY report_count DESC
      LIMIT 5
    `);

    res.json({
      summary: totals.rows[0],
      top_suburbs: topSuburbs.rows
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load metrics.' });
  }
});

// PATCH /api/admin/outages/:id/verify
router.patch('/outages/:id/verify', async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE outages SET is_verified = NOT is_verified WHERE id = $1 RETURNING id, is_verified`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Outage not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle verification.' });
  }
});

// DELETE /api/admin/outages/:id
router.delete('/outages/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM outages WHERE id = $1', [req.params.id]);
    res.json({ message: 'Outage removed by admin.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove outage.' });
  }
});

// DELETE /api/admin/users/:id — delete a normal user and all their inputs
router.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  const targetId = Number(req.params.id);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Verify user exists and is not an admin
    const check = await client.query('SELECT id, role FROM users WHERE id = $1', [targetId]);
    if (!check.rows.length) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'User not found.' });
    }
    if (check.rows[0].role === 'admin') {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Admin accounts cannot be deleted.' });
    }

    // Delete all inputs linked to this user
    await client.query('DELETE FROM comments WHERE user_id = $1', [targetId]);
    await client.query('DELETE FROM outage_confirmations WHERE user_id = $1', [targetId]);
    await client.query('DELETE FROM outages WHERE user_id = $1', [targetId]);

    // Finally delete the user
    await client.query('DELETE FROM users WHERE id = $1', [targetId]);

    await client.query('COMMIT');
    res.json({ message: 'User and all associated inputs deleted successfully.' });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error deleting user:', err.message);
    res.status(500).json({ error: 'Failed to delete user.' });
  } finally {
    client.release();
  }
});
module.exports = router;