const { CATEGORIES } = require('./catalogData');

const DEFAULT_BANNERS = [
  {
    title: 'Build Your IT Career with S3 Academy',
    subtitle: 'Industry-focused training and placement support for students and professionals.',
    image_url: '/images/banners/ij.png',
    cta_text: 'Enroll Now',
    cta_link: '/enquiry',
    display_order: 1,
    is_active: 1,
  },
  {
    title: 'Practical Training. Real Career Growth.',
    subtitle: 'Learn in-demand skills with expert guidance and hands-on sessions.',
    image_url: '/images/banners/ji.webp',
    cta_text: 'Enroll Now',
    cta_link: '/enquiry',
    display_order: 2,
    is_active: 1,
  },
];

const REQUIRED_COURSES = [
  {
    name: 'Python Programming – Basic & Advanced',
    category: 'engineering',
    short_description: 'Master Python from fundamentals to advanced programming with hands-on practice.',
    description: 'A complete Python training program covering core concepts, advanced topics, and real-world coding practice for students and job seekers.',
    what_you_learn: 'Python syntax and data types\nControl flow, functions and modules\nObject-oriented programming\nFile handling, exceptions and libraries\nMini projects and problem solving',
    syllabus: 'Module 1: Python Basics - Syntax, variables, data types, operators\nModule 2: Logic & Functions - Conditions, loops, functions, modules\nModule 3: Advanced Python - OOP, files, exceptions, libraries, mini project',
    topics: 'Core Python\nOOP\nFile handling\nLibraries\nProblem solving',
    benefits: 'Strong programming foundation\nHands-on coding practice\nProject-ready skills\nCareer support guidance',
    duration: '8 Weeks',
    mode: 'Online / Offline',
    featured: 1,
  },
  {
    name: 'Python with AI & Machine Learning',
    category: 'engineering',
    short_description: 'Learn Python for AI and machine learning with practical model-building sessions.',
    description: 'Build a strong foundation in Python, data handling, machine learning concepts, and AI applications through guided practical training.',
    what_you_learn: 'Python for data analysis\nMachine learning fundamentals\nModel training and evaluation\nIntro to AI use cases\nHands-on mini projects',
    syllabus: 'Module 1: Python & Data - Python refresher, NumPy, Pandas basics\nModule 2: Machine Learning - Supervised learning, evaluation, practice\nModule 3: AI Applications - Intro AI workflows and mini project',
    topics: 'Python\nNumPy/Pandas\nMachine Learning\nAI basics\nMini project',
    benefits: 'Practical AI/ML exposure\nHands-on model building\nIndustry-relevant skills\nCareer-focused learning',
    duration: '10 Weeks',
    mode: 'Online / Offline',
    featured: 1,
  },
  {
    name: 'SPSS Training',
    category: 'arts-science',
    short_description: 'Practical SPSS training for data entry, analysis, and interpretation.',
    description: 'Learn SPSS for academic and business data analysis with hands-on practice in data management, statistical tests, and reporting.',
    what_you_learn: 'SPSS interface and data entry\nData cleaning and coding\nDescriptive and inferential statistics\nCharts and output interpretation\nReporting results',
    syllabus: 'Module 1: SPSS Basics - Variables, data entry, file handling\nModule 2: Analysis - Frequencies, cross-tabs, t-tests, correlation\nModule 3: Reporting - Charts, output interpretation, report writing',
    topics: 'SPSS\nData analysis\nStatistical tests\nCharts\nReporting',
    benefits: 'Research-ready analysis skills\nHands-on SPSS practice\nClear result interpretation\nUseful for academics and projects',
    duration: '5 Weeks',
    mode: 'Online / Offline',
    featured: 0,
  },
  {
    name: 'MATLAB Training',
    category: 'engineering',
    short_description: 'Learn MATLAB for computation, simulation, and engineering problem solving.',
    description: 'Practical MATLAB training covering programming basics, plotting, matrix operations, and engineering applications.',
    what_you_learn: 'MATLAB environment and syntax\nMatrices and computations\nPlotting and visualization\nScripts and functions\nEngineering problem solving',
    syllabus: 'Module 1: MATLAB Basics - Interface, syntax, matrices\nModule 2: Programming - Scripts, functions, logic\nModule 3: Applications - Plotting, simulation, practical exercises',
    topics: 'MATLAB\nMatrices\nVisualization\nScripts\nSimulation',
    benefits: 'Practical engineering computation skills\nVisualization and simulation practice\nProject support readiness',
    duration: '6 Weeks',
    mode: 'Online / Offline',
    featured: 0,
  },
  {
    name: 'Full Stack Development',
    category: 'engineering',
    short_description: 'Build complete web applications with front-end and back-end technologies.',
    description: 'Hands-on full stack training covering modern web development, APIs, databases, and project deployment basics.',
    what_you_learn: 'HTML, CSS, JavaScript\nFrontend development\nBackend APIs and databases\nAuthentication basics\nComplete web project',
    syllabus: 'Module 1: Frontend - HTML, CSS, JavaScript, responsive UI\nModule 2: Backend - APIs, database, server-side basics\nModule 3: Project - Full stack app build and review',
    topics: 'HTML/CSS/JS\nFrontend\nBackend\nDatabase\nProject',
    benefits: 'End-to-end development skills\nReal project experience\nCareer-ready portfolio foundation',
    duration: '12 Weeks',
    mode: 'Online / Offline',
    featured: 1,
  },
  {
    name: 'Digital Marketing',
    category: 'arts-science',
    short_description: 'Learn practical digital marketing strategies for brands and businesses.',
    description: 'A practical digital marketing course covering SEO, social media, content, ads, and analytics for real-world promotion.',
    what_you_learn: 'Digital marketing fundamentals\nSEO and content basics\nSocial media marketing\nAds and campaign basics\nAnalytics and reporting',
    syllabus: 'Module 1: Foundations - Marketing basics, SEO, content\nModule 2: Channels - Social media, ads, email basics\nModule 3: Performance - Analytics, strategy, practical campaign',
    topics: 'SEO\nSocial media\nContent\nAds\nAnalytics',
    benefits: 'Practical marketing skills\nCampaign and content know-how\nUseful for jobs and business growth',
    duration: '8 Weeks',
    mode: 'Online / Offline',
    featured: 0,
  },
];

async function ensureSiteSchema(conn) {
  const safeAlter = async (sql) => { try { await conn.query(sql); } catch (e) { /* exists */ } };

  await conn.query(`
    CREATE TABLE IF NOT EXISTS banners (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NULL,
      subtitle TEXT NULL,
      image_url VARCHAR(1000) NOT NULL,
      mobile_image_url VARCHAR(1000) NULL,
      cta_text VARCHAR(100) NULL,
      cta_link VARCHAR(500) NULL,
      display_order INT DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS webinars (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NULL,
      short_description TEXT NULL,
      description TEXT NULL,
      image_url VARCHAR(1000) NULL,
      speaker_name VARCHAR(150) NULL,
      speaker_title VARCHAR(150) NULL,
      speaker_image_url VARCHAR(1000) NULL,
      webinar_date DATE NULL,
      start_time VARCHAR(50) NULL,
      duration VARCHAR(100) NULL,
      registration_status ENUM('open','closed') NOT NULL DEFAULT 'open',
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS webinar_applications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      webinar_id INT NULL,
      webinar_topic VARCHAR(255) NULL,
      speaker_name VARCHAR(150) NULL,
      webinar_date VARCHAR(100) NULL,
      webinar_time VARCHAR(100) NULL,
      duration VARCHAR(100) NULL,
      student_name VARCHAR(150) NOT NULL,
      mobile VARCHAR(30) NOT NULL,
      email VARCHAR(150) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_webinar_app_webinar (webinar_id),
      INDEX idx_webinar_app_email (email),
      INDEX idx_webinar_app_created (created_at)
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS placed_students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      photo_url VARCHAR(1000) NULL,
      course_completed VARCHAR(200) NULL,
      company_name VARCHAR(200) NULL,
      job_role VARCHAR(200) NULL,
      placement_year VARCHAR(20) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS gallery_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(200) NULL,
      type ENUM('image','video') NOT NULL DEFAULT 'image',
      media_url VARCHAR(1000) NOT NULL,
      thumbnail_url VARCHAR(1000) NULL,
      category VARCHAR(100) NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      display_order INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS blogs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NULL,
      excerpt TEXT NULL,
      content LONGTEXT NULL,
      featured_image VARCHAR(1000) NULL,
      author VARCHAR(150) NULL,
      category VARCHAR(100) NULL,
      is_published TINYINT(1) NOT NULL DEFAULT 0,
      published_at DATETIME NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await safeAlter('ALTER TABLE courses ADD COLUMN benefits TEXT NULL');
  await safeAlter('ALTER TABLE courses ADD COLUMN slug VARCHAR(255) NULL');
  await safeAlter("ALTER TABLE courses ADD COLUMN level VARCHAR(50) NULL DEFAULT 'Basic to Advanced'");
  await safeAlter('ALTER TABLE courses ADD COLUMN technologies TEXT NULL');
  await safeAlter('ALTER TABLE courses ADD COLUMN projects TEXT NULL');
  await safeAlter("ALTER TABLE courses ADD COLUMN certification VARCHAR(255) NULL DEFAULT 'Course completion certificate'");
  await safeAlter("ALTER TABLE courses ADD COLUMN placement_support TEXT NULL");
  await safeAlter('ALTER TABLE courses ADD COLUMN faq TEXT NULL');
  await safeAlter('ALTER TABLE courses ADD COLUMN images TEXT NULL');
  await safeAlter('ALTER TABLE webinars ADD COLUMN slug VARCHAR(255) NULL');
  await safeAlter('ALTER TABLE blogs ADD COLUMN slug VARCHAR(255) NULL');
}

function slugify(s) {
  return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 200);
}

async function ensureDefaultBanners(conn) {
  const [rows] = await conn.query('SELECT COUNT(*) AS c FROM banners');
  if (Number(rows[0]?.c || 0) > 0) return 0;
  for (const b of DEFAULT_BANNERS) {
    await conn.query(
      `INSERT INTO banners (title, subtitle, image_url, cta_text, cta_link, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [b.title, b.subtitle, b.image_url, b.cta_text, b.cta_link, b.display_order, b.is_active]
    );
  }
  return DEFAULT_BANNERS.length;
}

async function ensureRequiredCourses(conn) {
  // Insert only missing required courses. Never overwrite existing course data.
  const [engDept] = await conn.query("SELECT id FROM departments WHERE category='engineering' AND is_active=1 ORDER BY display_order ASC, id ASC LIMIT 1");
  const [artsDept] = await conn.query("SELECT id FROM departments WHERE category='arts-science' AND is_active=1 ORDER BY display_order ASC, id ASC LIMIT 1");
  const engDeptId = engDept[0]?.id || null;
  const artsDeptId = artsDept[0]?.id || null;
  let added = 0;
  for (const c of REQUIRED_COURSES) {
    const [existing] = await conn.query('SELECT id FROM courses WHERE name = ? LIMIT 1', [c.name]);
    if (existing.length > 0) continue;
    const deptId = c.category === 'engineering' ? engDeptId : artsDeptId;
    await conn.query(
      `INSERT INTO courses (name, department_id, category, short_description, description, what_you_learn, syllabus, topics, duration, mode, featured, availability, online_available, offline_available, is_active, benefits, slug)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', 1, 1, 1, ?, ?)`,
      [c.name, deptId, c.category, c.short_description, c.description, c.what_you_learn, c.syllabus, c.topics, c.duration, c.mode, c.featured ? 1 : 0, c.benefits || '', slugify(c.name)]
    );
    added++;
  }
  return added;
}

async function backfillCourseSlugs(conn) {
  const [rows] = await conn.query('SELECT id, name, slug FROM courses');
  let updated = 0;
  const used = new Set();
  for (const r of rows) {
    const existing = String(r.slug || '').trim();
    if (existing) used.add(existing.toLowerCase());
  }
  for (const r of rows) {
    const existing = String(r.slug || '').trim();
    if (existing) continue;
    let base = slugify(r.name) || `course-${r.id}`;
    let candidate = base;
    let n = 2;
    while (used.has(candidate.toLowerCase())) { candidate = `${base}-${n++}`; }
    await conn.query('UPDATE courses SET slug = ? WHERE id = ?', [candidate, r.id]);
    used.add(candidate.toLowerCase());
    updated++;
  }
  return updated;
}

async function ensureSiteBootstrap(conn) {
  await ensureSiteSchema(conn);
  const banners = await ensureDefaultBanners(conn);
  const courses = await ensureRequiredCourses(conn);
  const slugs = await backfillCourseSlugs(conn);
  return { bannersAdded: banners, coursesAdded: courses, slugsBackfilled: slugs };
}

module.exports = { ensureSiteBootstrap, ensureSiteSchema, slugify };
