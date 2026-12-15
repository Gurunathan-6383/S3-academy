const router = require('express').Router();
const pool = require('../db');

// Public categories. Frontend uses category keys ("engineering", "arts-science")
// and IDs for dependent catalogue requests.
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, `key`, name, display_order FROM categories ORDER BY display_order ASC, id ASC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, `key`, name, display_order FROM categories WHERE id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Category not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch category' });
  }
});

module.exports = router;
