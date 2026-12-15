
const mysql = require('mysql2/promise');
const fs = require('fs');

function getSslOptions() {
  if (process.env.DB_SSL !== 'true') {
    return undefined;
  }

  const caPath = process.env.DB_SSL_CA;

  if (!caPath) {
    throw new Error('DB_SSL_CA is required when DB_SSL=true');
  }

  if (!fs.existsSync(caPath)) {
    throw new Error(`TiDB CA certificate not found: ${caPath}`);
  }

  return {
    ca: fs.readFileSync(caPath, 'utf8'),
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true,
  };
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 's3_academy',

  ssl: getSslOptions(),

  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
});

module.exports = pool;
