const express = require('express');
const db = require('../models/db');
const { authMiddleware, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

// ── GET /api/reports ─────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  const { status, category, ward, page = 1, limit = 20 } = req.query;

  try {
    if (db.isInMemory) {
      let reports = [...db.store.reports];
      if (status)   reports = reports.filter(r => r.status === status);
      if (category) reports = reports.filter(r => r.category === category);
      if (ward)     reports = reports.filter(r => r.ward_number === parseInt(ward));
      reports.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      const offset = (parseInt(page) - 1) * parseInt(limit);
      return res.json({ reports: reports.slice(offset, offset + parseInt(limit)), total: reports.length, page: parseInt(page), limit: parseInt(limit) });
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const conditions = [];
    const values = [];
    let i = 1;
    if (status)   { conditions.push(`status = $${i++}`);      values.push(status); }
    if (category) { conditions.push(`category = $${i++}`);    values.push(category); }
    if (ward)     { conditions.push(`ward_number = $${i++}`); values.push(parseInt(ward)); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await db.query(
      `SELECT id, category, title, description, address_text, status, upvotes, ward_number, assigned_to, photo_url,
         ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng, created_at, updated_at
       FROM reports ${where} ORDER BY created_at DESC LIMIT $${i++} OFFSET $${i}`,
      [...values, parseInt(limit), offset]
    );
    const countResult = await db.query(`SELECT COUNT(*) FROM reports ${where}`, values);
    res.json({ reports: result.rows, total: parseInt(countResult.rows[0]?.count || 0), page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch reports.' });
  }
});

// ── GET /api/reports/nearby ───────────────────────────────────────────────────
router.get('/nearby', async (req, res) => {
  const { lat, lng, radius = 2000 } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng are required.' });

  try {
    if (db.isInMemory) {
      return res.json({ reports: db.store.reports.slice(0, 50) });
    }
    const result = await db.query(
      `SELECT id, category, title, status, upvotes, ward_number, address_text,
         ST_Y(location::geometry) AS lat, ST_X(location::geometry) AS lng,
         ST_Distance(location, ST_GeogFromText('SRID=4326;POINT(' || $2 || ' ' || $1 || ')')) AS distance_m, created_at
       FROM reports WHERE ST_DWithin(location, ST_GeogFromText('SRID=4326;POINT(' || $2 || ' ' || $1 || ')'), $3)
       ORDER BY distance_m ASC LIMIT 50`,
      [parseFloat(lat), parseFloat(lng), parseFloat(radius)]
    );
    res.json({ reports: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch nearby reports.' });
  }
});

// ── GET /api/reports/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    if (db.isInMemory) {
      const report = db.store.reports.find(r => r.id == req.params.id);
      if (!report) return res.status(404).json({ error: 'Report not found.' });
      return res.json({ report });
    }
    const result = await db.query(
      `SELECT r.*, ST_Y(r.location::geometry) AS lat, ST_X(r.location::geometry) AS lng, u.full_name AS reporter_name
       FROM reports r LEFT JOIN users u ON r.user_id = u.id WHERE r.id = $1`, [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Report not found.' });
    res.json({ report: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch report.' });
  }
});

// ── POST /api/reports ─────────────────────────────────────────────────────────
router.post('/', authMiddleware, async (req, res) => {
  const { category, title, description, lat, lng, address_text, ward_number } = req.body;
  if (!category || !title || !lat || !lng) {
    return res.status(400).json({ error: 'category, title, lat, and lng are required.' });
  }
  try {
    if (db.isInMemory) {
      const id = ++db.store.nextId;
      const user = db.store.users.find(u => u.id === req.user.id);
      const report = {
        id, user_id: req.user.id, category, title, description: description || '',
        lat: parseFloat(lat), lng: parseFloat(lng),
        address_text: address_text || '', ward_number: ward_number || null,
        status: 'pending', upvotes: 0, photo_url: null, after_photo_url: null,
        reporter_name: user?.full_name || 'Citizen',
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      db.store.reports.push(report);
      return res.status(201).json({ report: { id, category, title, status: 'pending', created_at: report.created_at } });
    }
    const result = await db.query(
      `INSERT INTO reports (user_id, category, title, description, location, address_text, ward_number)
       VALUES ($1, $2, $3, $4, ST_GeogFromText('SRID=4326;POINT(' || $6 || ' ' || $5 || ')'), $7, $8)
       RETURNING id, category, title, status, created_at`,
      [req.user.id, category, title, description, parseFloat(lat), parseFloat(lng), address_text, ward_number || null]
    );
    res.status(201).json({ report: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create report.' });
  }
});

// ── PATCH /api/reports/:id/status ─────────────────────────────────────────────
router.patch('/:id/status', authMiddleware, requireRole(['admin', 'government']), async (req, res) => {
  const { status, assigned_to } = req.body;
  const validStatuses = ['pending', 'in_progress', 'resolved', 'rejected'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
  }
  try {
    if (db.isInMemory) {
      const report = db.store.reports.find(r => r.id == req.params.id);
      if (!report) return res.status(404).json({ error: 'Report not found.' });
      report.status = status;
      if (assigned_to) report.assigned_to = assigned_to;
      if (status === 'resolved') report.resolved_at = new Date().toISOString();
      return res.json({ report: { id: report.id, status, assigned_to: report.assigned_to, resolved_at: report.resolved_at } });
    }
    const result = await db.query(
      `UPDATE reports SET status = $1, assigned_to = COALESCE($2, assigned_to),
         resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE resolved_at END
       WHERE id = $3 RETURNING id, status, assigned_to, resolved_at`,
      [status, assigned_to || null, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Report not found.' });
    res.json({ report: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update status.' });
  }
});

// ── PATCH /api/reports/:id/resolve ────────────────────────────────────────────
router.patch('/:id/resolve', authMiddleware, requireRole(['government']), async (req, res) => {
  const { after_photo_url } = req.body;
  if (!after_photo_url) return res.status(400).json({ error: 'after_photo_url is required.' });
  try {
    if (db.isInMemory) {
      const report = db.store.reports.find(r => r.id == req.params.id);
      if (!report) return res.status(404).json({ error: 'Report not found.' });
      report.status = 'resolved'; report.after_photo_url = after_photo_url;
      report.resolved_by = req.user.id; report.resolved_at = new Date().toISOString();
      return res.json({ report });
    }
    const result = await db.query(
      `UPDATE reports SET status = 'resolved', after_photo_url = $1, resolved_by = $2, resolved_at = NOW()
       WHERE id = $3 RETURNING id, status, after_photo_url, resolved_by, resolved_at`,
      [after_photo_url, req.user.id, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Report not found.' });
    res.json({ report: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to resolve report.' });
  }
});

// ── GET /api/reports/:id/comments ─────────────────────────────────────────────
router.get('/:id/comments', async (req, res) => {
  try {
    if (db.isInMemory) {
      const comments = db.store.report_comments.filter(c => c.report_id == req.params.id);
      return res.json({ comments });
    }
    const result = await db.query(
      `SELECT c.*, u.full_name AS author_name FROM report_comments c
       LEFT JOIN users u ON c.user_id = u.id WHERE c.report_id = $1 ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    res.json({ comments: result.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments.' });
  }
});

// ── POST /api/reports/:id/comments ────────────────────────────────────────────
router.post('/:id/comments', authMiddleware, async (req, res) => {
  const { body } = req.body;
  if (!body) return res.status(400).json({ error: 'body is required.' });
  try {
    if (db.isInMemory) {
      const id = ++db.store.nextId;
      const user = db.store.users.find(u => u.id === req.user.id);
      const comment = { id, report_id: req.params.id, user_id: req.user.id, body, author_name: user?.full_name || 'Citizen', created_at: new Date().toISOString() };
      db.store.report_comments.push(comment);
      return res.status(201).json({ comment });
    }
    const result = await db.query(
      `INSERT INTO report_comments (report_id, user_id, body) VALUES ($1, $2, $3) RETURNING *`,
      [req.params.id, req.user.id, body]
    );
    res.status(201).json({ comment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add comment.' });
  }
});

// ── POST /api/reports/:id/like ────────────────────────────────────────────────
router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    if (db.isInMemory) {
      const report = db.store.reports.find(r => r.id == req.params.id);
      if (!report) return res.status(404).json({ error: 'Report not found.' });
      if (report.status !== 'resolved') return res.status(400).json({ error: 'Can only like resolved reports.' });
      report.upvotes = (report.upvotes || 0) + 1;
      return res.json({ id: report.id, upvotes: report.upvotes });
    }
    const reportRes = await db.query('SELECT status FROM reports WHERE id = $1', [req.params.id]);
    if (!reportRes.rows.length) return res.status(404).json({ error: 'Report not found.' });
    if (reportRes.rows[0].status !== 'resolved') return res.status(400).json({ error: 'Can only like resolved reports.' });
    await db.query('INSERT INTO report_likes (report_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [req.params.id, req.user.id]);
    const result = await db.query('UPDATE reports SET upvotes = upvotes + 1 WHERE id = $1 RETURNING id, upvotes', [req.params.id]);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to like.' });
  }
});

module.exports = router;
