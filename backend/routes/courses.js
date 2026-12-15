const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

const baseSelect = `SELECT c.*, d.name AS department_name, d.category AS department_category,
                           COALESCE(d.category_id, cat.id) AS effective_category_id,
                           c.name AS course_name
                    FROM courses c
                    LEFT JOIN departments d ON c.department_id = d.id
                    LEFT JOIN categories cat ON cat.\`key\` = c.category OR cat.id = d.category_id`;

router.get('/', async (req, res) => {
  try {
    const { category, category_id, department_id, featured, include_unavailable, include_inactive } = req.query;
    let sql = `${baseSelect} WHERE 1=1`;
    const params = [];
    if (category) { sql += ' AND c.category = ?'; params.push(category); }
    if (category_id) { sql += ' AND COALESCE(d.category_id, cat.id) = ?'; params.push(Number(category_id)); }
    if (department_id) { sql += ' AND c.department_id = ?'; params.push(Number(department_id)); }
    if (featured) { sql += ' AND c.featured = 1'; }
    if (!include_unavailable) { sql += " AND (c.availability IS NULL OR c.availability = 'Available')"; }
    if (!include_inactive) { sql += ' AND COALESCE(c.is_active, 1) = 1'; }
    sql += ' ORDER BY c.featured DESC, c.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch courses' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`${baseSelect} WHERE c.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Course not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch course' });
  }
});

function pickCourse(body) {
  const b = body || {};
  return {
    name: (b.name || '').trim(),
    department_id: b.department_id ? Number(b.department_id) : null,
    category: b.category || 'engineering',
    short_description: b.short_description || '',
    description: b.description || '',
    what_you_learn: b.what_you_learn || '',
    syllabus: b.syllabus || '',
    topics: b.topics || '',
    duration: b.duration || '',
    mode: b.mode || 'Offline / Online',
    image: b.image || '',
    featured: b.featured ? 1 : 0,
    availability: b.availability === 'Unavailable' ? 'Unavailable' : 'Available',
    online_available: b.online_available === 0 || b.online_available === false ? 0 : 1,
    offline_available: b.offline_available === 0 || b.offline_available === false ? 0 : 1,
    is_active: b.is_active === 0 || b.is_active === false ? 0 : 1,
  };
}

router.post('/', auth, async (req, res) => {
  try {
    const c = pickCourse(req.body);
    if (!c.name || !c.category) return res.status(400).json({ message: 'Name and category are required' });
    const [r] = await pool.query(
      `INSERT INTO courses (name, department_id, category, short_description, description, what_you_learn, syllabus, topics, duration, mode, image, featured, availability, online_available, offline_available, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.name, c.department_id, c.category, c.short_description, c.description, c.what_you_learn, c.syllabus, c.topics, c.duration, c.mode, c.image, c.featured, c.availability, c.online_available, c.offline_available, c.is_active]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create course' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const c = pickCourse(req.body);
    await pool.query(
      `UPDATE courses SET name=?, department_id=?, category=?, short_description=?, description=?, what_you_learn=?, syllabus=?, topics=?, duration=?, mode=?, image=?, featured=?, availability=?, online_available=?, offline_available=?, is_active=? WHERE id=?`,
      [c.name, c.department_id, c.category, c.short_description, c.description, c.what_you_learn, c.syllabus, c.topics, c.duration, c.mode, c.image, c.featured, c.availability, c.online_available, c.offline_available, c.is_active, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update course' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM courses WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete course' });
  }
});

module.exports = router;
