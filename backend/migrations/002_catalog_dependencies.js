// Run manually/explicitly with: node backend/migrations/002_catalog_dependencies.js
// Safe bootstrap only: seeds default catalogue when the DB is empty. Never overwrites admin-managed data.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');
const { ensureCatalog } = require('../catalogSeed');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 's3_academy',
  });
  try {
    const result = await ensureCatalog(conn);
    if (result && result.seeded) {
      console.log('Catalogue bootstrap completed (fresh database).');
    } else {
      console.log('Catalogue bootstrap skipped: existing data preserved.');
    }
    if (result && result.managementCoursesAdded) {
      console.log(`Added ${result.managementCoursesAdded} missing Management course(s).`);
    }
    if (result && result.artsScienceReorg) {
      const r = result.artsScienceReorg;
      console.log(`Arts & Science reorg: moved ${r.movedCourses || 0} course(s), deactivated ${r.deactivatedDepartments || 0} old department(s).`);
    }
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error('Catalog migration failed:', err.message);
  process.exit(1);
});
