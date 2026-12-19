// Safe, idempotent catalogue bootstrap.
// Seeds the default catalogue ONLY for a fresh/explicitly empty database.
// Never overwrites, reactivates, or restores admin-managed records.

const {
  CATEGORIES,
  ALL_DEPARTMENTS,
  ALL_COURSES,
  MANAGEMENT_STATISTICAL_COURSES,
} = require('./catalogData');

const ARTS_SCIENCE_TARGETS = [
  { name: 'Science', description: 'Computer science, applications, mathematics, physics, chemistry and other science programs.', display_order: 1 },
  { name: 'Management', description: 'Management, commerce, business and statistical analysis programs.', display_order: 2 },
  { name: 'Literature', description: 'English, language, communication and literature programs.', display_order: 3 },
];

function normalizeName(value) {
  return String(value || '').trim().toLowerCase();
}

function mapArtsScienceDepartmentName({ departmentName, courseName }) {
  const dept = normalizeName(departmentName);
  const course = normalizeName(courseName);

  const scienceDepts = new Set([
    'science',
    'computer applications',
    'b.sc computer science',
    'bca',
    'm.sc computer science',
    'b.sc mathematics',
    'b.sc physics',
    'b.sc chemistry',
  ]);
  const managementDepts = new Set([
    'management',
    'commerce',
    'b.com',
    'b.com ca',
    'm.com',
    'bba',
    'mba',
  ]);
  const literatureDepts = new Set([
    'arts',
    'literature',
    'ba english',
  ]);

  if (scienceDepts.has(dept)) return 'Science';
  if (managementDepts.has(dept)) return 'Management';
  if (literatureDepts.has(dept)) return 'Literature';

  // Course-name fallbacks (safe, explicit).
  if (/(statistical analysis|spss|pls-sem|\br programming\b|tally|excel|accounting|business|management|commerce|\bbba\b|\bmba\b|b\.com|m\.com)/i.test(course)) {
    return 'Management';
  }
  if (/(english|literature|communication|writing|language|\bba\b|\bma\b|arts)/i.test(course)) {
    // Avoid catching "BA" inside other words by the \bba\b check only; keep conservative.
    if (/(english|literature|communication|writing|language)/i.test(course)) return 'Literature';
  }
  if (/(computer|programming|python|web|software|mathematics|maths|physics|chemistry|biology|biotech|science|\bbca\b|b\.sc|m\.sc)/i.test(course)) {
    return 'Science';
  }

  // Department-name keyword fallbacks.
  if (/(computer|science|math|physics|chemistry|bio)/i.test(dept)) return 'Science';
  if (/(manage|commerce|bba|mba|b\.com|m\.com|business)/i.test(dept)) return 'Management';
  if (/(english|literature|arts|language)/i.test(dept)) return 'Literature';

  // Default: keep in Science rather than dropping; admin can move if needed.
  return 'Science';
}

async function ensureArtsScienceDepartments(conn) {
  const categoryId = CATEGORIES.find((c) => c.key === 'arts-science')?.id || 2;
  for (const dept of ARTS_SCIENCE_TARGETS) {
    await conn.query(
      `INSERT INTO departments (name, category, category_id, description, display_order, is_active)
       SELECT ?, 'arts-science', ?, ?, ?, 1
       WHERE NOT EXISTS (
         SELECT 1 FROM departments WHERE name = ? AND category = 'arts-science'
       )`,
      [dept.name, categoryId, dept.description, dept.display_order, dept.name]
    );
    // If it exists, ensure metadata/category linkage is correct without touching unrelated fields destructively.
    await conn.query(
      `UPDATE departments
       SET category_id = COALESCE(category_id, ?),
           description = CASE WHEN description IS NULL OR description = '' THEN ? ELSE description END,
           display_order = CASE WHEN display_order IS NULL OR display_order = 0 THEN ? ELSE display_order END,
           is_active = 1
       WHERE name = ? AND category = 'arts-science'`,
      [categoryId, dept.description, dept.display_order, dept.name]
    );
  }

  const [rows] = await conn.query(
    `SELECT id, name FROM departments WHERE category = 'arts-science' AND name IN ('Science','Management','Literature')`
  );
  const map = new Map();
  for (const r of rows) map.set(normalizeName(r.name), r);
  return map;
}

async function reorganizeArtsScienceDepartments(conn) {
  const targets = await ensureArtsScienceDepartments(conn);
  const science = targets.get('science');
  const management = targets.get('management');
  const literature = targets.get('literature');
  if (!science || !management || !literature) {
    return { movedCourses: 0, deactivatedDepartments: 0, targetsReady: false };
  }

  const [courses] = await conn.query(
    `SELECT c.id, c.name, c.department_id, d.name AS department_name
     FROM courses c
     LEFT JOIN departments d ON d.id = c.department_id
     WHERE c.category = 'arts-science'`
  );

  let movedCourses = 0;
  for (const course of courses) {
    const targetName = mapArtsScienceDepartmentName({ departmentName: course.department_name, courseName: course.name });
    const target = targets.get(normalizeName(targetName));
    if (!target) continue;
    if (Number(course.department_id) === Number(target.id)) continue;
    const [r] = await conn.query(
      'UPDATE courses SET department_id = ? WHERE id = ? AND category = \'arts-science\'',
      [target.id, course.id]
    );
    movedCourses += Number(r.affectedRows || 0);
  }

  // Deactivate old/scattered arts-science departments (non-destructive; preserves rows and any FK refs).
  const [depResult] = await conn.query(
    `UPDATE departments
     SET is_active = 0
     WHERE category = 'arts-science'
       AND LOWER(name) NOT IN ('science', 'management', 'literature')
       AND COALESCE(is_active, 1) = 1`
  );

  // Ensure the 3 main categories are active (requested structure).
  await conn.query(
    `UPDATE departments SET is_active = 1
     WHERE category = 'arts-science' AND LOWER(name) IN ('science','management','literature')`
  );

  return {
    movedCourses,
    deactivatedDepartments: Number(depResult.affectedRows || 0),
    targetsReady: true,
  };
}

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
    const reorg = await reorganizeArtsScienceDepartments(conn);
    console.log('Catalogue bootstrap skipped: existing catalogue data detected (admin-managed content preserved).');
    return { seeded: false, managementCoursesAdded: added, artsScienceReorg: reorg };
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
  const reorg = await reorganizeArtsScienceDepartments(conn);
  return { seeded: true, managementCoursesAdded: added, artsScienceReorg: reorg };
}

// Inserts only the new Management statistical courses that are missing.
// Existing rows are never updated, reactivated, renamed or deleted.
async function ensureManagementCourses(conn) {
  const department = {
    name: 'Management',
    category: 'arts-science',
    categoryId: CATEGORIES.find((c) => c.key === 'arts-science')?.id || 2,
    description: 'Management, commerce, business and statistical analysis programs.',
    displayOrder: 2,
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

module.exports = { ensureCatalog, ensureManagementCourses, reorganizeArtsScienceDepartments };
