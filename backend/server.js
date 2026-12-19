
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { ensureCatalog } = require('./catalogSeed');
const { ensureSiteBootstrap } = require('./siteBootstrap');

const app = express();
const PORT = process.env.PORT || 5000;

function normalizeOrigin(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

const allowedOrigins = new Set(
  [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://s3-academy.vercel.app',
    process.env.CLIENT_URL,
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

function isAllowedOrigin(origin) {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;
  if (allowedOrigins.has(normalized)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized)) return true;
  if (/^https:\/\/s3-academy(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(normalized)) return true;
  return false;
}

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser/server-to-server requests with no Origin header.
    if (!origin) return callback(null, true);

    const normalized = normalizeOrigin(origin);
    if (isAllowedOrigin(normalized)) return callback(null, normalized);

    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    name: 'S3 Academy API',
  });
});

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/departments', require('./routes/departments'));
app.use('/api/courses', require('./routes/courses'));
app.use('/api/programs', require('./routes/programs'));
app.use('/api/enquiries', require('./routes/enquiries'));
app.use('/api/public/enquiries', require('./routes/enquiries'));
app.use('/api/admin/enquiries', require('./routes/enquiries'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/banners', require('./routes/banners'));
app.use('/api/webinars', require('./routes/webinars'));
app.use('/api/webinar-applications', require('./routes/webinarApplications'));
app.use('/api/placed-students', require('./routes/placedStudents'));
app.use('/api/gallery', require('./routes/gallery'));
app.use('/api/blogs', require('./routes/blogs'));

// Serve frontend build in production
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'S3 Academy API is running successfully',
    status: 'Backend connected',
  });
});

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));

  app.use((req, res, next) => {
    if (
      req.method !== 'GET' ||
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads')
    ) {
      return next();
    }

    res.sendFile(path.join(frontendDist, 'index.html'));
  });
}

// Error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || 'Server error',
  });
});

// TiDB SSL configuration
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

// Database initialization
async function initDatabase() {
  const {
    DB_HOST,
    DB_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
  } = process.env;

  const dbName = DB_NAME || 's3_academy';

  const conn = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: Number(DB_PORT || 3306),
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
    ssl: getSslOptions(),
    multipleStatements: true,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\`
       CHARACTER SET utf8mb4
       COLLATE utf8mb4_unicode_ci`
    );

    await conn.query(`USE \`${dbName}\``);

    // Main tables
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
        FOREIGN KEY (department_id)
          REFERENCES departments(id)
          ON DELETE SET NULL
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

    // Safe migrations
    const safeAlter = async (sql) => {
      try {
        await conn.query(sql);
      } catch (error) {
        if (
          !String(error.message).toLowerCase().includes('duplicate column') &&
          error.code !== 'ER_DUP_FIELDNAME'
        ) {
          throw error;
        }
      }
    };

    await safeAlter(
      'ALTER TABLE courses ADD COLUMN syllabus TEXT NULL'
    );

    await safeAlter(
      'ALTER TABLE courses ADD COLUMN topics TEXT NULL'
    );

    await safeAlter(
      "ALTER TABLE courses ADD COLUMN availability VARCHAR(50) NOT NULL DEFAULT 'Available'"
    );

    await safeAlter(
      'ALTER TABLE courses ADD COLUMN online_available TINYINT(1) NOT NULL DEFAULT 1'
    );

    await safeAlter(
      'ALTER TABLE courses ADD COLUMN offline_available TINYINT(1) NOT NULL DEFAULT 1'
    );

    // Student enquiries table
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
        enquiry_status ENUM(
          'New','Contacted','Interested','Joined','Closed'
        ) NOT NULL DEFAULT 'New',
        is_read TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_enquiry_status (enquiry_status),
        INDEX idx_enquiry_created (created_at),
        INDEX idx_enquiry_course (course_name),
        INDEX idx_enquiry_dept (department),
        INDEX idx_enquiry_mode (training_mode)
      );
    `);
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN category_id INT NULL'
    );
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN category_name VARCHAR(100) NULL'
    );
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN department_id INT NULL'
    );
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN department_name VARCHAR(150) NULL'
    );
    await safeAlter(
      "ALTER TABLE student_enquiries ADD COLUMN preferred_duration_type ENUM('weeks','months') NULL"
    );
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN preferred_duration_value INT NULL'
    );
    await safeAlter(
      'ALTER TABLE student_enquiries ADD COLUMN is_read TINYINT(1) NOT NULL DEFAULT 0'
    );
    const [legacy] = await conn.query(
      'SELECT COUNT(*) AS c FROM enquiries'
    );
    const [modern] = await conn.query(
      'SELECT COUNT(*) AS c FROM student_enquiries'
    );
    if (
      Number(legacy[0]?.c || 0) > 0 &&
      Number(modern[0]?.c || 0) === 0
    ) {
      const [oldRows] = await conn.query(
        'SELECT * FROM enquiries ORDER BY id ASC'
      );
      for (const r of oldRows) {
        const ref = `S3-LEGACY-${String(r.id).padStart(4, '0')}`;
        const statusMap = {
          new: 'New',
          contacted: 'Contacted',
          closed: 'Closed',
        };
        await conn.query(
          `INSERT IGNORE INTO student_enquiries
            (
              enquiry_reference,
              student_name,
              mobile,
              email,
              college_name,
              degree,
              department,
              year_of_study,
              course_id,
              course_name,
              training_mode,
              preferred_start_date,
              message,
              enquiry_status,
              is_read,
              created_at,
              updated_at
            )
            VALUES (
              ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?,
              'Offline', NULL, ?, ?, 1, ?, ?
            )`,
          [
            ref,
            r.name || 'Unknown',
            r.mobile || '',
            r.email || '',
            r.college || '-',
            r.degree || '-',
            r.department || '-',
            'Not specified',
            r.interested_course || 'General Enquiry',
            r.message || '',
            statusMap[(r.status || 'new').toLowerCase()] || 'New',
            r.created_at || new Date(),
            r.created_at || new Date(),
          ]
        );
      }
      console.log(`Migrated ${oldRows.length} legacy enquiries.`);
    }
    const adminUser = process.env.ADMIN_USERNAME || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin123';

    const [admins] = await conn.query(
      'SELECT id FROM admins WHERE username = ?',
      [adminUser]
    );

    if (admins.length === 0) {


      const hash = await bcrypt.hash(adminPass, 10);

      await conn.query(
        'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
        [adminUser, hash]
      );

      console.log(`Seeded admin user: ${adminUser}`);
    }
    const defaultSettings = {
      address: 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai - 625001.',
      working_hours: 'Monday - Saturday: 9:00 AM - 7:00 PM',
      phone: '',
      email: '',
      whatsapp: '',
      hero_title: 'Build Your Skills. Shape Your Future.',
      hero_subtitle: 'Practical training and skill development programs for Engineering and Arts & Science students.',
    };
    for (const [key, value] of Object.entries(defaultSettings)) {
      await conn.query(
        'INSERT IGNORE INTO settings (`key`, `value`) VALUES (?, ?)',
        [key, value]
      );
    }
    const catalogResult = await ensureCatalog(conn);
    if (catalogResult && catalogResult.seeded) {
      console.log('Seeded default catalogue (fresh database).');
    }
    if (catalogResult && catalogResult.managementCoursesAdded) {
      console.log(`Added ${catalogResult.managementCoursesAdded} missing Management course(s).`);
    }
    if (catalogResult && catalogResult.artsScienceReorg) {
      const r = catalogResult.artsScienceReorg;
      console.log(`Arts & Science reorg: moved ${r.movedCourses || 0} course(s), deactivated ${r.deactivatedDepartments || 0} old department(s).`);
    }
    const siteResult = await ensureSiteBootstrap(conn);
    if (siteResult) {
      console.log(`Site bootstrap: banners added=${siteResult.bannersAdded || 0}, required courses added=${siteResult.coursesAdded || 0}.`);
    }
    const [progRows] = await conn.query(
      'SELECT COUNT(*) AS c FROM programs'
    );
    if (Number(progRows[0].c) === 0) {
      const programs = [
        [
          'Programming Training',
          'Build a strong foundation in programming with hands-on coding practice and problem-solving.',
          1,
        ],
        [
          'Full Stack Development',
          'Learn front-end and back-end development to build complete, real-world web applications.',
          2,
        ],
        [
          'AI & ML Training',
          'Understand the basics of artificial intelligence and machine learning through practical sessions.',
          3,
        ],
        [
          'Software Development',
          'Learn how to design, build and test software applications with a structured approach.',
          4,
        ],
        [
          'Project Development',
          'Get guided support to plan, build and present academic or personal projects.',
          5,
        ],
        [
          'Hardware Training',
          'Hands-on training in core hardware concepts and practical lab-oriented skills.',
          6,
        ],
        [
          'Technical Workshops',
          'Short, focused workshops on trending tools and technologies for students.',
          7,
        ],
        [
          'Final Year Project Guidance',
          'End-to-end guidance for final year students from idea selection to implementation and demo.',
          8,
        ],
      ];
      for (const program of programs) {
        await conn.query(
          'INSERT INTO programs (name, description, display_order) VALUES (?, ?, ?)',
          program
        );
      }
      console.log('Seeded training programs.');
    }
    const [testRows] = await conn.query(
      'SELECT COUNT(*) AS c FROM testimonials'
    );
    if (Number(testRows[0].c) === 0) {
      const tests = [
        [
          'Arun K.',
          'Programming Training',
          'The training helped me understand programming concepts clearly and build my own small projects.',
          5,
        ],
        [
          'Karthik R.',
          'Full Stack Development',
          
          'Good teaching and clear explanations. The project sessions helped me understand how real applications work.',
          5,
        ],
        [
          'Raji T.',
          'AutoCAD',
          'The trainer explained every concept patiently. The hands-on practice made learning much easier.',
          5,
        ],
      ];
      for (const test of tests) {
        await conn.query(
          'INSERT INTO testimonials (name, course, message, rating) VALUES (?, ?, ?, ?)',
          test
        );
      }
      console.log('Seeded testimonials.');
    }
    console.log('Database initialization completed successfully.');
  } finally {
    await conn.end();
  }
}
initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`S3 Academy API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database initialization failed:', err.message);
    console.error(err.stack);
    app.listen(PORT, () => {
      console.log(
        `S3 Academy API running on port ${PORT} (DB not connected)`
      );
    });
  });