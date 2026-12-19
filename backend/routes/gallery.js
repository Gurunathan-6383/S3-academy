const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

function pick(body) {
  const b = body || {};
  const type = b.type === 'video' ? 'video' : 'image';
  return {
    title: String(b.title || '').trim(),
    type,
    media_url: String(b.media_url || b.image_url || b.url || '').trim(),
    thumbnail_url: String(b.thumbnail_url || '').trim(),
    category: String(b.category || '').trim(),
    is_active: b.is_active === 0 || b.is_active === false || b.is_active === '0' ? 0 : 1,
    display_order: Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 0,
  };
}

router.get('/', async (req, res) => {
  try {
    const includeAll = req.query.all === '1';
    const { type, category } = req.query;
    const where = [];
    const params = [];
    if (!includeAll) where.push('is_active = 1');
    if (type) { where.push('type = ?'); params.push(type); }
    if (category) { where.push('category = ?'); params.push(category); }
    const [rows] = await pool.query(
      `SELECT * FROM gallery_items ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY display_order ASC, id DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch gallery items' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const g = pick(req.body);
    if (!g.media_url) return res.status(400).json({ message: 'Media URL is required' });
    const [r] = await pool.query(
      `INSERT INTO gallery_items (title, type, media_url, thumbnail_url, category, is_active, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [g.title, g.type, g.media_url, g.thumbnail_url, g.category, g.is_active, g.display_order]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create gallery item' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const g = pick(req.body);
    if (!g.media_url) return res.status(400).json({ message: 'Media URL is required' });
    await pool.query(
      `UPDATE gallery_items SET title=?, type=?, media_url=?, thumbnail_url=?, category=?, is_active=?, display_order=? WHERE id=?`,
      [g.title, g.type, g.media_url, g.thumbnail_url, g.category, g.is_active, g.display_order, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update gallery item' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM gallery_items WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete gallery item' });
  }
});

module.exports = router;
