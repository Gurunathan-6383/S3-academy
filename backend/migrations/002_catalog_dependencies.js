// Run manually with: node backend/migrations/002_catalog_dependencies.js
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
    await ensureCatalog(conn);
    console.log('Catalog relationship migration completed. Existing records were preserved.');
  } finally {
    await conn.end();
  }
})().catch((err) => {
  console.error('Catalog migration failed:', err.message);
  process.exit(1);
});
