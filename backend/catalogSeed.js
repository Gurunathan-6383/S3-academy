// Safe, idempotent catalogue bootstrap.
// Seeds the default catalogue ONLY for a fresh/explicitly empty database.
// Never overwrites, reactivates, or restores admin-managed records.

const { CATEGORIES, ALL_DEPARTMENTS, ALL_COURSES } = require('./catalogData');

async function ensureCatalog(conn) {
  const safeAlter = async (sql) => {
    try { await conn.query(sql); } catch (err) { /* column/index already exists */ }
  };

  await conn.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      \`key\` VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Schema-only migrations (non-destructive): add columns if missing.
  await safeAlter('ALTER TABLE departments ADD COLUMN category_id INT NULL');
  await safeAlter('ALTER TABLE departments ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('ALTER TABLE courses ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');

  // Ensure base category rows exist (no overwrite of existing rows).
  for (const c of CATEGORIES) {
    await conn.query(
      'INSERT IGNORE INTO categories (id, `key`, name, display_order) VALUES (?, ?, ?, ?)',
      [c.id, c.key, c.name, c.id]
    );
  }

  // Bootstrap seed runs only when the catalogue is empty (fresh install).
  // This prevents admin deletions/renames/deactivations/edits from being reverted on restart.
  const [deptCountRows] = await conn.query('SELECT COUNT(*) AS c FROM departments');
  const [courseCountRows] = await conn.query('SELECT COUNT(*) AS c FROM courses');
  const hasExistingCatalog = Number(deptCountRows[0]?.c || 0) > 0 || Number(courseCountRows[0]?.c || 0) > 0;
  if (hasExistingCatalog) {
    console.log('Catalogue bootstrap skipped: existing catalogue data detected (admin-managed content preserved).');
    return { seeded: false };
  }

  const departmentsByKey = new Map();
  for (const d of ALL_DEPARTMENTS) {
    const key = `${d.category}:${d.name.toLowerCase()}`;
    if (departmentsByKey.has(key)) continue;
    const categoryId = CATEGORIES.find((c) => c.key === d.category)?.id || null;
    const [r] = await conn.query(
      'INSERT INTO departments (name, category, category_id, description, display_order, is_active) VALUES (?, ?, ?, ?, ?, 1)',
      [d.name, d.category, categoryId, d.description || '', d.display_order]
    );
    departmentsByKey.set(key, { id: r.insertId, name: d.name, category: d.category, category_id: categoryId });
  }

  for (const c of ALL_COURSES) {
    const dep = departmentsByKey.get(`${c.category}:${c.department.toLowerCase()}`);
    if (!dep) continue;
    await conn.query(
      `INSERT INTO courses
        (name, department_id, category, short_description, description, what_you_learn, duration, mode, featured, availability, online_available, offline_available, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?, ?, 1)`,
      [
        c.name,
        dep.id,
        c.category,
        c.short_description || '',
        c.description || '',
        c.what_you_learn || '',
        c.duration || '',
        c.mode || 'Offline / Online',
        c.featured ? 1 : 0,
        String(c.mode || '').toLowerCase().includes('online') ? 1 : 0,
        String(c.mode || '').toLowerCase().includes('offline') ? 1 : 0,
      ]
    );
  }

  return { seeded: true };
}

module.exports = { ensureCatalog };
