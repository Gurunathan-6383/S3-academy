const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

function pick(body) {
  const b = body || {};
  return {
    name: String(b.name || '').trim(),
    photo_url: String(b.photo_url || b.photo || '').trim(),
    course_completed: String(b.course_completed || b.course || '').trim(),
    company_name: String(b.company_name || b.company || '').trim(),
    job_role: String(b.job_role || b.role || '').trim(),
    placement_year: String(b.placement_year || b.year || '').trim(),
    is_active: b.is_active === 0 || b.is_active === false || b.is_active === '0' ? 0 : 1,
    display_order: Number.isFinite(Number(b.display_order)) ? Number(b.display_order) : 0,
  };
}

router.get('/', async (req, res) => {
  try {
    const includeAll = req.query.all === '1';
    const [rows] = await pool.query(
      `SELECT * FROM placed_students ${includeAll ? '' : 'WHERE is_active = 1'} ORDER BY display_order ASC, placement_year DESC, id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch placed students' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const p = pick(req.body);
    if (!p.name) return res.status(400).json({ message: 'Student name is required' });
    const [r] = await pool.query(
      `INSERT INTO placed_students (name, photo_url, course_completed, company_name, job_role, placement_year, is_active, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.name, p.photo_url, p.course_completed, p.company_name, p.job_role, p.placement_year, p.is_active, p.display_order]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create placed student' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const p = pick(req.body);
    if (!p.name) return res.status(400).json({ message: 'Student name is required' });
    await pool.query(
      `UPDATE placed_students SET name=?, photo_url=?, course_completed=?, company_name=?, job_role=?, placement_year=?, is_active=?, display_order=? WHERE id=?`,
      [p.name, p.photo_url, p.course_completed, p.company_name, p.job_role, p.placement_year, p.is_active, p.display_order, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update placed student' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM placed_students WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete placed student' });
  }
});

module.exports = router;
