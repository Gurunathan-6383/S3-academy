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
    const { category, category_id, department_id, featured, include_unavailable, include_inactive, slug } = req.query;
    let sql = `${baseSelect} WHERE 1=1`;
    const params = [];
    if (category) { sql += ' AND c.category = ?'; params.push(category); }
    if (category_id) { sql += ' AND COALESCE(d.category_id, cat.id) = ?'; params.push(Number(category_id)); }
    if (department_id) { sql += ' AND c.department_id = ?'; params.push(Number(department_id)); }
    if (featured) { sql += ' AND c.featured = 1'; }
    if (slug) { sql += ' AND c.slug = ?'; params.push(String(slug)); }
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

function normalizeSlug(s) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 200);
}

async function findCourseByKey(key) {
  const raw = String(key || '').trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) {
    const [rows] = await pool.query(`${baseSelect} WHERE c.id = ? LIMIT 1`, [Number(raw)]);
    return rows[0] || null;
  }
  // 1) exact slug
  {
    const [rows] = await pool.query(`${baseSelect} WHERE c.slug = ? LIMIT 1`, [raw]);
    if (rows[0]) return rows[0];
  }
  // 2) normalized slug match
  const normalized = normalizeSlug(raw);
  if (normalized) {
    const [rows] = await pool.query(`${baseSelect} WHERE c.slug = ? LIMIT 1`, [normalized]);
    if (rows[0]) return rows[0];
    // 3) fallback: compare normalized names/slugs in JS (small table, safe)
    const [all] = await pool.query(`${baseSelect} WHERE COALESCE(c.is_active,1)=1`);
    const found = all.find((c) => normalizeSlug(c.slug) === normalized || normalizeSlug(c.name) === normalized);
    if (found) return found;
  }
  return null;
}

router.get('/slug/:slug', async (req, res) => {
  try {
    const row = await findCourseByKey(req.params.slug);
    if (!row) return res.status(404).json({ message: 'Course not found' });
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch course' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const row = await findCourseByKey(req.params.id);
    if (!row) return res.status(404).json({ message: 'Course not found' });
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch course' });
  }
});

function slugify(s) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 200);
}

function pickCourse(body) {
  const b = body || {};
  const name = (b.name || '').trim();
  return {
    name,
    slug: String(b.slug || slugify(name)).trim() || null,
    department_id: b.department_id ? Number(b.department_id) : null,
    category: b.category || 'engineering',
    short_description: b.short_description || '',
    description: b.description || '',
    what_you_learn: b.what_you_learn || '',
    syllabus: b.syllabus || '',
    topics: b.topics || '',
    benefits: b.benefits || '',
    level: b.level || 'Basic to Advanced',
    technologies: b.technologies || '',
    projects: b.projects || '',
    certification: b.certification || 'Course completion certificate',
    placement_support: b.placement_support || 'Placement assistance and career guidance available.',
    faq: b.faq || '',
    duration: b.duration || '',
    mode: b.mode || 'Offline / Online',
    image: b.image || '',
    images: b.images || '',
    featured: b.featured ? 1 : 0,
    availability: b.availability === 'Unavailable' ? 'Unavailable' : 'Available',
    online_available: b.online_available === 0 || b.online_available === false || b.online_available === '0' ? 0 : 1,
    offline_available: b.offline_available === 0 || b.offline_available === false || b.offline_available === '0' ? 0 : 1,
    is_active: b.is_active === 0 || b.is_active === false || b.is_active === '0' ? 0 : 1,
  };
}

router.post('/', auth, async (req, res) => {
  try {
    const c = pickCourse(req.body);
    if (!c.name || !c.category) return res.status(400).json({ message: 'Name and category are required' });
    const [r] = await pool.query(
      `INSERT INTO courses (name, slug, department_id, category, short_description, description, what_you_learn, syllabus, topics, benefits, level, technologies, projects, certification, placement_support, faq, duration, mode, image, images, featured, availability, online_available, offline_available, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.name, c.slug, c.department_id, c.category, c.short_description, c.description, c.what_you_learn, c.syllabus, c.topics, c.benefits, c.level, c.technologies, c.projects, c.certification, c.placement_support, c.faq, c.duration, c.mode, c.image, c.images, c.featured, c.availability, c.online_available, c.offline_available, c.is_active]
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
      `UPDATE courses SET name=?, slug=?, department_id=?, category=?, short_description=?, description=?, what_you_learn=?, syllabus=?, topics=?, benefits=?, level=?, technologies=?, projects=?, certification=?, placement_support=?, faq=?, duration=?, mode=?, image=?, images=?, featured=?, availability=?, online_available=?, offline_available=?, is_active=? WHERE id=?`,
      [c.name, c.slug, c.department_id, c.category, c.short_description, c.description, c.what_you_learn, c.syllabus, c.topics, c.benefits, c.level, c.technologies, c.projects, c.certification, c.placement_support, c.faq, c.duration, c.mode, c.image, c.images, c.featured, c.availability, c.online_available, c.offline_available, c.is_active, req.params.id]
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
