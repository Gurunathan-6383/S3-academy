const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

function slugify(s) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 200);
}

function pick(body) {
  const b = body || {};
  const title = String(b.title || '').trim();
  return {
    title,
    slug: String(b.slug || slugify(title)).trim() || null,
    short_description: String(b.short_description || '').trim(),
    description: String(b.description || '').trim(),
    image_url: String(b.image_url || b.image || '').trim(),
    speaker_name: String(b.speaker_name || '').trim(),
    speaker_title: String(b.speaker_title || '').trim(),
    speaker_image_url: String(b.speaker_image_url || '').trim(),
    webinar_date: b.webinar_date ? String(b.webinar_date).slice(0, 10) : null,
    start_time: String(b.start_time || '').trim(),
    duration: String(b.duration || '').trim(),
    registration_status: b.registration_status === 'closed' ? 'closed' : 'open',
    is_active: b.is_active === 0 || b.is_active === false || b.is_active === '0' ? 0 : 1,
  };
}

// Public list. ?scope=upcoming|past|all&all=1 for admin
router.get('/', async (req, res) => {
  try {
    const scope = String(req.query.scope || 'all');
    const includeAll = req.query.all === '1';
    const where = [];
    const params = [];
    if (!includeAll) {
      where.push('is_active = 1');
    }
    // Upcoming/past based on date; if no date, treat as upcoming when active
    if (scope === 'upcoming') {
      where.push("(webinar_date IS NULL OR webinar_date >= CURDATE())");
    } else if (scope === 'past') {
      where.push('webinar_date IS NOT NULL AND webinar_date < CURDATE()');
    }
    const sql = `SELECT * FROM webinars ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY 
      CASE WHEN webinar_date IS NULL THEN 1 ELSE 0 END ASC,
      webinar_date ${scope === 'past' ? 'DESC' : 'ASC'}, start_time ASC, id DESC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch webinars' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM webinars WHERE id = ? OR slug = ? LIMIT 1', [req.params.id, req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Webinar not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch webinar' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const w = pick(req.body);
    if (!w.title) return res.status(400).json({ message: 'Webinar title is required' });
    const [r] = await pool.query(
      `INSERT INTO webinars (title, slug, short_description, description, image_url, speaker_name, speaker_title, speaker_image_url, webinar_date, start_time, duration, registration_status, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [w.title, w.slug, w.short_description, w.description, w.image_url, w.speaker_name, w.speaker_title, w.speaker_image_url, w.webinar_date, w.start_time, w.duration, w.registration_status, w.is_active]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create webinar' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const w = pick(req.body);
    if (!w.title) return res.status(400).json({ message: 'Webinar title is required' });
    await pool.query(
      `UPDATE webinars SET title=?, slug=?, short_description=?, description=?, image_url=?, speaker_name=?, speaker_title=?, speaker_image_url=?, webinar_date=?, start_time=?, duration=?, registration_status=?, is_active=? WHERE id=?`,
      [w.title, w.slug, w.short_description, w.description, w.image_url, w.speaker_name, w.speaker_title, w.speaker_image_url, w.webinar_date, w.start_time, w.duration, w.registration_status, w.is_active, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update webinar' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM webinars WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete webinar' });
  }
});

module.exports = router;
