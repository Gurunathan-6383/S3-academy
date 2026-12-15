
const mysql = require('mysql2/promise');
const fs = require('fs');
console.log('DB SSL enabled:', process.env.DB_SSL === 'true');
console.log('DB SSL CA path:', process.env.DB_SSL_CA);
console.log(
  'DB SSL CA file exists:',
  process.env.DB_SSL_CA
    ? fs.existsSync(process.env.DB_SSL_CA)
    : false
);
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 's3_academy',

  ssl: process.env.DB_SSL === 'true'
    ? {
        ca: fs.readFileSync(process.env.DB_SSL_CA, 'utf8'),
        rejectUnauthorized: true,
      }
    : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  multipleStatements: true,
});

module.exports = pool;
