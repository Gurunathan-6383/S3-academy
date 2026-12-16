// Safe, idempotent catalogue bootstrap.
// Seeds the default catalogue ONLY for a fresh/explicitly empty database.
// Never overwrites, reactivates, or restores admin-managed records.

const {
  CATEGORIES,
  ALL_DEPARTMENTS,
  ALL_COURSES,
  MANAGEMENT_STATISTICAL_COURSES,
} = require('./catalogData');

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
  await safeAlter('ALTER TABLE courses ADD COLUMN syllabus TEXT NULL');
  await safeAlter('ALTER TABLE courses ADD COLUMN topics TEXT NULL');
  await safeAlter("ALTER TABLE courses ADD COLUMN availability VARCHAR(50) NOT NULL DEFAULT 'Available'");
  await safeAlter('ALTER TABLE courses ADD COLUMN online_available TINYINT(1) NOT NULL DEFAULT 1');
  await safeAlter('ALTER TABLE courses ADD COLUMN offline_available TINYINT(1) NOT NULL DEFAULT 1');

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
    const added = await ensureManagementCourses(conn);
    console.log('Catalogue bootstrap skipped: existing catalogue data detected (admin-managed content preserved).');
    return { seeded: false, managementCoursesAdded: added };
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
        (name, department_id, category, short_description, description, what_you_learn,
         syllabus, topics, duration, mode, featured, availability,
         online_available, offline_available, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?, ?, 1)`,
      [
        c.name,
        dep.id,
        c.category,
        c.short_description || '',
        c.description || '',
        c.what_you_learn || '',
        c.syllabus || '',
        c.topics || '',
        c.duration || '',
        c.mode || 'Offline / Online',
        c.featured ? 1 : 0,
        String(c.mode || '').toLowerCase().includes('online') ? 1 : 0,
        String(c.mode || '').toLowerCase().includes('offline') ? 1 : 0,
      ]
    );
  }

  const added = await ensureManagementCourses(conn);
  return { seeded: true, managementCoursesAdded: added };
}

// Inserts only the new Management statistical courses that are missing.
// Existing rows are never updated, reactivated, renamed or deleted.
async function ensureManagementCourses(conn) {
  const department = {
    name: 'Management',
    category: 'arts-science',
    categoryId: CATEGORIES.find((c) => c.key === 'arts-science')?.id || 2,
    description: 'Develop management and business fundamentals.',
    displayOrder: 22,
  };

  await conn.query(
    `INSERT INTO departments (name, category, category_id, description, display_order, is_active)
     SELECT ?, ?, ?, ?, ?, 1
     WHERE NOT EXISTS (
       SELECT 1 FROM departments WHERE name = ? AND category = ?
     )`,
    [
      department.name,
      department.category,
      department.categoryId,
      department.description,
      department.displayOrder,
      department.name,
      department.category,
    ]
  );

  const [deptRows] = await conn.query(
    'SELECT id FROM departments WHERE name = ? AND category = ? ORDER BY id ASC LIMIT 1',
    [department.name, department.category]
  );
  const departmentId = deptRows[0]?.id;
  if (!departmentId) return 0;

  let added = 0;
  for (const course of MANAGEMENT_STATISTICAL_COURSES) {
    const mode = course.mode || 'Offline / Online';
    const [result] = await conn.query(
      `INSERT INTO courses
        (name, department_id, category, short_description, description, what_you_learn,
         syllabus, topics, duration, mode, featured, availability,
         online_available, offline_available, is_active)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', ?, ?, 1
       WHERE NOT EXISTS (
         SELECT 1 FROM courses WHERE name = ? AND department_id = ?
       )`,
      [
        course.name,
        departmentId,
        course.category,
        course.short_description || '',
        course.description || '',
        course.what_you_learn || '',
        course.syllabus || '',
        course.topics || '',
        course.duration || '',
        mode,
        course.featured ? 1 : 0,
        /online/i.test(mode) ? 1 : 0,
        /offline/i.test(mode) ? 1 : 0,
        course.name,
        departmentId,
      ]
    );
    added += Number(result.affectedRows || 0);
  }

  return added;
}

module.exports = { ensureCatalog, ensureManagementCourses };
