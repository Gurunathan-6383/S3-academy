// Safe, idempotent catalogue bootstrap/migration.
// Adds category IDs and active flags, repairs department/course relationships,
// and inserts only missing reference rows. Existing data is never deleted.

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

  await safeAlter('ALTER TABLE departments ADD COLUMN category_id INT NULL');
  await safeAlter('ALTER TABLE departments ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('ALTER TABLE courses ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('UPDATE departments SET is_active = 1 WHERE is_active IS NULL');
  await safeAlter('UPDATE courses SET is_active = 1 WHERE is_active IS NULL');

  for (const c of CATEGORIES) {
    await conn.query(
      'INSERT IGNORE INTO categories (id, `key`, name, display_order) VALUES (?, ?, ?, ?)',
      [c.id, c.key, c.name, c.id]
    );
  }

  await conn.query(`
    UPDATE departments d
    JOIN categories c ON c.\`key\` = d.category
    SET d.category_id = c.id
    WHERE d.category_id IS NULL OR d.category_id = 0
  `);

  const [departmentRows] = await conn.query('SELECT id, name, category, category_id FROM departments');
  const departmentsByKey = new Map();
  for (const d of departmentRows) {
    departmentsByKey.set(`${String(d.category || '').toLowerCase()}:${String(d.name || '').trim().toLowerCase()}`, d);
  }

  for (const d of ALL_DEPARTMENTS) {
    const key = `${d.category}:${d.name.toLowerCase()}`;
    const existing = departmentsByKey.get(key)
      || departmentRows.find((row) => String(row.name || '').trim().toLowerCase() === d.name.toLowerCase());
    const categoryId = CATEGORIES.find((c) => c.key === d.category)?.id || null;
    if (existing) {
      await conn.query(
        'UPDATE departments SET category = ?, category_id = COALESCE(category_id, ?), display_order = CASE WHEN display_order = 0 THEN ? ELSE display_order END, is_active = 1 WHERE id = ?',
        [d.category, categoryId, d.display_order, existing.id]
      );
      departmentsByKey.set(key, { ...existing, category: d.category, category_id: categoryId });
    } else {
      const [r] = await conn.query(
        'INSERT INTO departments (name, category, category_id, description, display_order, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [d.name, d.category, categoryId, d.description || '', d.display_order]
      );
      const created = { id: r.insertId, name: d.name, category: d.category, category_id: categoryId };
      departmentRows.push(created);
      departmentsByKey.set(key, created);
    }
  }

  const [courseRows] = await conn.query('SELECT id, name, department_id, category FROM courses');
  const courseByName = new Map();
  for (const c of courseRows) {
    courseByName.set(`${String(c.category || '').toLowerCase()}:${String(c.name || '').trim().toLowerCase()}`, c);
  }

  for (const c of ALL_COURSES) {
    const dep = departmentsByKey.get(`${c.category}:${c.department.toLowerCase()}`)
      || departmentRows.find((row) => String(row.name || '').trim().toLowerCase() === c.department.toLowerCase());
    if (!dep) continue;
    const key = `${c.category}:${c.name.toLowerCase()}`;
    const existing = courseByName.get(key);
    const expectedCategory = CATEGORIES.find((x) => x.key === dep.category);
    if (existing) {
      // Repair broken relationships without changing user-managed course content.
      await conn.query(
        'UPDATE courses SET department_id = ?, category = ?, is_active = 1 WHERE id = ?',
        [dep.id, expectedCategory ? dep.category : c.category, existing.id]
      );
    } else {
      const [r] = await conn.query(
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
      const created = { id: r.insertId, name: c.name, department_id: dep.id, category: c.category };
      courseRows.push(created);
      courseByName.set(key, created);
    }
  }
}

module.exports = { ensureCatalog };
