const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

function pick(body) {
  const b = body || {};
  return {
    title: String(b.title || '').trim(),
    subtitle: String(b.subtitle || '').trim(),
    image_url: String(b.image_url || b.image || '').trim(),
    mobile_image_url: String(b.mobile_image_url || '').trim(),
    cta_text: String(b.cta_text || 'Enroll Now').trim(),
    cta_link: String(b.cta_link || '/enquiry').trim(),
    display_order: Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 0,
    is_active: b.is_active === 0 || b.is_active === false || b.is_active === '0' ? 0 : 1,
  };
}

// Public: active banners
router.get('/', async (req, res) => {
  try {
    const includeAll = req.query.all === '1';
    const [rows] = await pool.query(
      `SELECT * FROM banners ${includeAll ? '' : 'WHERE is_active = 1'} ORDER BY display_order ASC, id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch banners' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM banners WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Banner not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch banner' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const b = pick(req.body);
    if (!b.image_url) return res.status(400).json({ message: 'Banner image is required' });
    const [r] = await pool.query(
      `INSERT INTO banners (title, subtitle, image_url, mobile_image_url, cta_text, cta_link, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.title, b.subtitle, b.image_url, b.mobile_image_url, b.cta_text, b.cta_link, b.display_order, b.is_active]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create banner' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const b = pick(req.body);
    if (!b.image_url) return res.status(400).json({ message: 'Banner image is required' });
    await pool.query(
      `UPDATE banners SET title=?, subtitle=?, image_url=?, mobile_image_url=?, cta_text=?, cta_link=?, display_order=?, is_active=? WHERE id=?`,
      [b.title, b.subtitle, b.image_url, b.mobile_image_url, b.cta_text, b.cta_link, b.display_order, b.is_active, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update banner' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM banners WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete banner' });
  }
});

module.exports = router;
