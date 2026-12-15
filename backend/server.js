require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const { ensureCatalog } = require('./catalogSeed');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || true, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true, name: 'S3 Academy API' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/departments', require('./routes/departments'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/programs', require('./routes/programs'));
app.use('/api/enquiries', require('./routes/enquiries'));
app.use('/api/public/enquiries', require('./routes/enquiries')); // spec alias
app.use('/api/admin/enquiries', require('./routes/enquiries')); // spec alias
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Serve frontend build in production (if present)
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // Express 5 no longer supports the legacy '*' route pattern.
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

async function initDatabase() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const dbName = DB_NAME || 's3_academy';
  const conn = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: Number(DB_PORT || 3306),
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
    multipleStatements: true,
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${dbName}\``);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      \`key\` VARCHAR(50) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      category ENUM('engineering','arts-science') NOT NULL,
      description TEXT,
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      department_id INT,
      category ENUM('engineering','arts-science') NOT NULL,
      short_description VARCHAR(500),
      description TEXT,
      what_you_learn TEXT,
      duration VARCHAR(100),
      mode VARCHAR(100) DEFAULT 'Offline / Online',
      image VARCHAR(500),
      featured TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS programs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      description TEXT,
      image VARCHAR(500),
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      email VARCHAR(150) NOT NULL,
      college VARCHAR(200),
      degree VARCHAR(100),
      department VARCHAR(150),
      interested_course VARCHAR(200),
      message TEXT,
      status ENUM('new','contacted','closed') DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      course VARCHAR(150),
      message TEXT NOT NULL,
      rating INT DEFAULT 5,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      \`key\` VARCHAR(100) PRIMARY KEY,
      \`value\` TEXT
    );
  `);

  // Safe migrations for existing databases
  const safeAlter = async (sql) => { try { await conn.query(sql); } catch (e) { /* ignore if already exists */ } };
  await safeAlter("ALTER TABLE courses ADD COLUMN syllabus TEXT NULL");
  await safeAlter("ALTER TABLE courses ADD COLUMN topics TEXT NULL");
  await safeAlter("ALTER TABLE courses ADD COLUMN availability VARCHAR(50) NOT NULL DEFAULT 'Available'");
  await safeAlter("ALTER TABLE courses ADD COLUMN online_available TINYINT(1) NOT NULL DEFAULT 1");
  await safeAlter("ALTER TABLE courses ADD COLUMN offline_available TINYINT(1) NOT NULL DEFAULT 1");

  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN category_id INT NULL");
  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN category_name VARCHAR(100) NULL");
  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN department_id INT NULL");
  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN department_name VARCHAR(150) NULL");
  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN preferred_duration_type ENUM('weeks','months') NULL");
  await safeAlter("ALTER TABLE student_enquiries ADD COLUMN preferred_duration_value INT NULL");

  await conn.query(`
    CREATE TABLE IF NOT EXISTS student_enquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      enquiry_reference VARCHAR(40) NOT NULL UNIQUE,
      student_name VARCHAR(150) NOT NULL,
      mobile VARCHAR(20) NOT NULL,
      email VARCHAR(150) NOT NULL,
      college_name VARCHAR(200) NOT NULL,
      degree VARCHAR(100) NOT NULL,
      department VARCHAR(150) NOT NULL,
      year_of_study VARCHAR(50) NOT NULL,
      category_id INT NULL,
      category_name VARCHAR(100) NULL,
      department_id INT NULL,
      department_name VARCHAR(150) NULL,
      course_id INT NULL,
      course_name VARCHAR(200) NOT NULL,
      training_mode ENUM('Online','Offline') NOT NULL,
      preferred_duration_type ENUM('weeks','months') NULL,
      preferred_duration_value INT NULL,
      preferred_start_date DATE NULL,
      message TEXT,
      enquiry_status ENUM('New','Contacted','Interested','Joined','Closed') NOT NULL DEFAULT 'New',
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_enquiry_status (enquiry_status),
      INDEX idx_enquiry_created (created_at),
      INDEX idx_enquiry_course (course_name),
      INDEX idx_enquiry_dept (department),
      INDEX idx_enquiry_mode (training_mode)
    );
  `);

  // Migrate legacy enquiries into student_enquiries (one-time, best-effort)
  const [legacy] = await conn.query('SELECT COUNT(*) AS c FROM enquiries');
  const [modern] = await conn.query('SELECT COUNT(*) AS c FROM student_enquiries');
  if ((legacy[0]?.c || 0) > 0 && (modern[0]?.c || 0) === 0) {
    const [oldRows] = await conn.query('SELECT * FROM enquiries ORDER BY id ASC');
    for (const r of oldRows) {
      const ref = `S3-LEGACY-${String(r.id).padStart(4, '0')}`;
      const statusMap = { new: 'New', contacted: 'Contacted', closed: 'Closed' };
      await conn.query(
        `INSERT IGNORE INTO student_enquiries
          (enquiry_reference, student_name, mobile, email, college_name, degree, department, year_of_study, course_id, course_name, training_mode, preferred_start_date, message, enquiry_status, is_read, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, 'Offline', NULL, ?, ?, 1, ?, ?)`,
        [ref, r.name || 'Unknown', r.mobile || '', r.email || '', r.college || '-', r.degree || '-', r.department || '-', 'Not specified', r.interested_course || 'General Enquiry', r.message || '', statusMap[(r.status||'new').toLowerCase()] || 'New', r.created_at || new Date(), r.created_at || new Date()]
      );
    }
    console.log(`Migrated ${oldRows.length} legacy enquiries.`);
  }

  // Seed admin
  const bcrypt = require('bcryptjs');
  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  const [admins] = await conn.query('SELECT id FROM admins WHERE username = ?', [adminUser]);
  if (admins.length === 0) {
    const hash = await bcrypt.hash(adminPass, 10);
    await conn.query('INSERT INTO admins (username, password_hash) VALUES (?, ?)', [adminUser, hash]);
    console.log(`Seeded admin user: ${adminUser}`);
  }

  // Seed settings
  const defaultSettings = {
    address: 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.',
    working_hours: 'Monday - Saturday: 9:00 AM - 7:00 PM',
    phone: '',
    email: '',
    whatsapp: '',
    hero_title: 'Build Your Skills. Shape Your Future.',
    hero_subtitle: 'Practical training and skill development programs for Engineering and Arts & Science students.',
  };
  for (const [key, value] of Object.entries(defaultSettings)) {
    await conn.query('INSERT IGNORE INTO settings (`key`, `value`) VALUES (?, ?)', [key, value]);
  }

  // Seed/repair departments and courses by category/department ID (safe and idempotent).
  await ensureCatalog(conn);
  console.log('Catalogue departments and courses ready.');

  // Seed programs
  const [progRows] = await conn.query('SELECT COUNT(*) as c FROM programs');
  if (progRows[0].c === 0) {
    const programs = [
      ['Programming Training', 'Build a strong foundation in programming with hands-on coding practice and problem-solving.', 1],
      ['Full Stack Development', 'Learn front-end and back-end development to build complete, real-world web applications.', 2],
      ['AI & ML Training', 'Understand the basics of artificial intelligence and machine learning through practical sessions.', 3],
      ['Software Development', 'Learn how to design, build and test software applications with a structured approach.', 4],
      ['Project Development', 'Get guided support to plan, build and present your academic or personal projects.', 5],
      ['Hardware Training', 'Hands-on training in core hardware concepts and practical lab-oriented skills.', 6],
      ['Technical Workshops', 'Short, focused workshops on trending tools and technologies for students.', 7],
      ['Final Year Project Guidance', 'End-to-end guidance for final year students from idea selection to implementation and demo.', 8],
    ];
    for (const p of programs) {
      await conn.query('INSERT INTO programs (name, description, display_order) VALUES (?, ?, ?)', p);
    }
    console.log('Seeded training programs.');
  }

  // Seed testimonials
  const [testRows] = await conn.query('SELECT COUNT(*) as c FROM testimonials');
  if (testRows[0].c === 0) {
    const tests = [
      ['Priya S.', 'Python Programming', 'The classes were very practical and easy to follow. I gained confidence to build my own small projects.', 5],
      ['Karthik R.', 'Full Stack Development', 'Good teaching and clear explanations. The project sessions helped me understand how real applications work.', 5],
      ['Divya M.', 'AutoCAD', 'The trainer explained every concept patiently. The hands-on practice made learning much easier.', 5],
    ];
    for (const t of tests) {
      await conn.query('INSERT INTO testimonials (name, course, message, rating) VALUES (?, ?, ?, ?)', t);
    }
    console.log('Seeded testimonials.');
  }

  await conn.end();
  console.log('Database ready.');
}

initDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`S3 Academy API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    console.error('Make sure MySQL is running and the .env credentials are correct.');
    // Still start server so frontend can show friendly errors
    app.listen(PORT, () => console.log(`S3 Academy API running on http://localhost:${PORT} (DB not connected)`));
  });
