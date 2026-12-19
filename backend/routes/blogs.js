const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

function slugify(s) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 200);
}

function pick(body) {
  const b = body || {};
  const title = String(b.title || '').trim();
  const isPublished = b.is_published === 1 || b.is_published === true || b.is_published === '1';
  return {
    title,
    slug: String(b.slug || slugify(title)).trim() || null,
    excerpt: String(b.excerpt || '').trim(),
    content: String(b.content || '').trim(),
    featured_image: String(b.featured_image || b.image || '').trim(),
    author: String(b.author || 'S3 Academy').trim(),
    category: String(b.category || '').trim(),
    is_published: isPublished ? 1 : 0,
    published_at: b.published_at ? b.published_at : (isPublished ? new Date() : null),
  };
}

router.get('/', async (req, res) => {
  try {
    const includeAll = req.query.all === '1';
    const [rows] = await pool.query(
      `SELECT * FROM blogs ${includeAll ? '' : 'WHERE is_published = 1'} ORDER BY COALESCE(published_at, created_at) DESC, id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch blogs' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const key = req.params.id;
    const isNum = /^\d+$/.test(String(key));
    const [rows] = await pool.query(
      isNum ? 'SELECT * FROM blogs WHERE id = ? LIMIT 1' : 'SELECT * FROM blogs WHERE slug = ? LIMIT 1',
      [key]
    );
    if (!rows.length) return res.status(404).json({ message: 'Blog not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch blog' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const b = pick(req.body);
    if (!b.title) return res.status(400).json({ message: 'Blog title is required' });
    const [r] = await pool.query(
      `INSERT INTO blogs (title, slug, excerpt, content, featured_image, author, category, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.title, b.slug, b.excerpt, b.content, b.featured_image, b.author, b.category, b.is_published, b.published_at]
    );
    res.status(201).json({ id: r.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create blog' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const b = pick(req.body);
    if (!b.title) return res.status(400).json({ message: 'Blog title is required' });
    // Preserve existing published_at if already published and not provided
    let publishedAt = b.published_at;
    if (b.is_published) {
      const [existing] = await pool.query('SELECT published_at FROM blogs WHERE id=?', [req.params.id]);
      if (!publishedAt && existing[0]?.published_at) publishedAt = existing[0].published_at;
      if (!publishedAt) publishedAt = new Date();
    } else {
      publishedAt = b.published_at || null;
    }
    await pool.query(
      `UPDATE blogs SET title=?, slug=?, excerpt=?, content=?, featured_image=?, author=?, category=?, is_published=?, published_at=? WHERE id=?`,
      [b.title, b.slug, b.excerpt, b.content, b.featured_image, b.author, b.category, b.is_published, publishedAt, req.params.id]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update blog' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM blogs WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete blog' });
  }
});

module.exports = router;
