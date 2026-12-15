const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// Shared catalogue query. The public enquiry form loads departments by the
// selected category ID/key; admin listing can include inactive departments.
function getDepartments({ category, category_id, include_inactive }) {
  let sql = `SELECT d.*, c.name AS category_name
             FROM departments d
             LEFT JOIN categories c ON c.id = d.category_id OR c.\`key\` = d.category
             WHERE 1=1`;
  const params = [];
  if (category) { sql += ' AND d.category = ?'; params.push(category); }
  if (category_id) { sql += ' AND COALESCE(d.category_id, c.id) = ?'; params.push(Number(category_id)); }
  if (!include_inactive) { sql += ' AND COALESCE(d.is_active, 1) = 1'; }
  sql += ' ORDER BY d.display_order ASC, d.id ASC';
  return pool.query(sql, params);
}

router.get('/', async (req, res) => {
  try {
    const { category, category_id, include_inactive } = req.query;
    const [rows] = await getDepartments({ category, category_id, include_inactive });
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch departments' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, category, category_id, description, display_order, is_active } = req.body || {};
    if (!name || !category) return res.status(400).json({ message: 'Name and category are required' });
    let resolvedCategoryId = category_id ? Number(category_id) : null;
    if (!resolvedCategoryId) {
      const [cat] = await pool.query('SELECT id FROM categories WHERE `key` = ?', [category]);
      resolvedCategoryId = cat[0]?.id || null;
    }
    const [r] = await pool.query(
      'INSERT INTO departments (name, category, category_id, description, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [name.trim(), category, resolvedCategoryId, description || '', Number(display_order) || 0, is_active === false ? 0 : 1]
    );
    res.status(201).json({ id: r.insertId, name, category, category_id, description, display_order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create department' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { name, category, category_id, description, display_order, is_active } = req.body || {};
    let resolvedCategoryId = category_id ? Number(category_id) : null;
    if (!resolvedCategoryId && category) {
      const [cat] = await pool.query('SELECT id FROM categories WHERE `key` = ?', [category]);
      resolvedCategoryId = cat[0]?.id || null;
    }
    await pool.query(
      'UPDATE departments SET name=?, category=?, category_id=?, description=?, display_order=?, is_active=? WHERE id=?',
      [name, category, resolvedCategoryId, description || '', Number(display_order) || 0, is_active === false ? 0 : 1, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update department' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM departments WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete department' });
  }
});

module.exports = router;
