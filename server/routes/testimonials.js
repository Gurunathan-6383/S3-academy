const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM testimonials ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch testimonials' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, course, message, rating } = req.body || {};
    if (!name || !message) return res.status(400).json({ message: 'Name and message are required' });
    const [r] = await pool.query(
      'INSERT INTO testimonials (name, course, message, rating) VALUES (?, ?, ?, ?)',
      [name.trim(), course || '', message.trim(), Math.min(5, Math.max(1, Number(rating) || 5))]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create testimonial' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { name, course, message, rating } = req.body || {};
    await pool.query(
      'UPDATE testimonials SET name=?, course=?, message=?, rating=? WHERE id=?',
      [name, course || '', message, Math.min(5, Math.max(1, Number(rating) || 5)), req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update testimonial' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM testimonials WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete testimonial' });
  }
});

module.exports = router;
