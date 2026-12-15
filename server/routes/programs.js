const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM programs ORDER BY display_order ASC, id ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch programs' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, description, image, display_order } = req.body || {};
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const [r] = await pool.query(
      'INSERT INTO programs (name, description, image, display_order) VALUES (?, ?, ?, ?)',
      [name.trim(), description || '', image || '', Number(display_order) || 0]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create program' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, image, display_order } = req.body || {};
    await pool.query(
      'UPDATE programs SET name=?, description=?, image=?, display_order=? WHERE id=?',
      [name, description || '', image || '', Number(display_order) || 0, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update program' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM programs WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete program' });
  }
});

module.exports = router;
