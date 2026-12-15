const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const ExcelJS = require('exceljs');

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}
function isValidMobile(mobile) {
  return /^[6-9]\d{9}$/.test(String(mobile || '').trim());
}
function makeRef() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `S3-${y}${m}${day}-${rand}`;
}

function normalizeStatus(s) {
  const allowed = ['New', 'Contacted', 'Interested', 'Joined', 'Closed'];
  const found = allowed.find((a) => a.toLowerCase() === String(s || '').toLowerCase());
  return found || null;
}

async function getCourseIfExists(course_id) {
  if (!course_id) return null;
  const [rows] = await pool.query(
    `SELECT c.id, c.name, c.department_id, c.category, c.availability, c.online_available, c.offline_available, d.name AS department_name
     FROM courses c LEFT JOIN departments d ON c.department_id = d.id WHERE c.id = ?`,
    [course_id]
  );
  return rows[0] || null;
}

// PUBLIC: submit enquiry
router.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    const student_name = String(b.student_name || b.name || '').trim();
    const mobile = String(b.mobile || '').trim();
    const email = String(b.email || '').trim();
    const college_name = String(b.college_name || b.college || '').trim();
    const degree = String(b.degree || '').trim();
    const department = String(b.department_name || b.department || '').trim();
    const year_of_study = String(b.year_of_study || '').trim();
    const category_id = b.category_id ? Number(b.category_id) : null;
    const category_name = String(b.category_name || (b.category === 'arts-science' ? 'Arts & Science' : b.category === 'engineering' ? 'Engineering' : '') || '').trim();
    const department_id = b.department_id ? Number(b.department_id) : null;
    const department_name = String(b.department_name || b.department || '').trim();
    const course_id = b.course_id ? Number(b.course_id) : null;
    let course_name = String(b.course_name || b.interested_course || '').trim();
    const training_mode = String(b.training_mode || '').trim();
    const preferred_duration_type = String(b.preferred_duration_type || '').toLowerCase().trim();
    const preferred_duration_value = b.preferred_duration_value ? Number(b.preferred_duration_value) : null;
    const preferred_start_date = b.preferred_start_date ? String(b.preferred_start_date) : null;
    const message = String(b.message || '').trim();

    const missing = [];
    if (!student_name) missing.push('Student name');
    if (!mobile) missing.push('Mobile number');
    if (!email) missing.push('Email');
    if (!college_name) missing.push('College name');
    if (!degree) missing.push('Degree');
    if (!department_name) missing.push('Department');
    if (!year_of_study) missing.push('Year of study');
    if (!course_name && !course_id) missing.push('Course');
    if (!training_mode) missing.push('Training mode');
    if (!preferred_duration_type || !preferred_duration_value) missing.push('Preferred training duration');
    if (missing.length) return res.status(400).json({ message: `Please fill all required fields: ${missing.join(', ')}` });

    if (!isValidMobile(mobile)) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
    if (!isValidEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });
    if (!['Online', 'Offline'].includes(training_mode)) return res.status(400).json({ message: 'Please select a valid training mode (Online or Offline).' });
    if (!['weeks', 'months'].includes(preferred_duration_type)) return res.status(400).json({ message: 'Please select a valid duration type (weeks or months).' });
    if (!Number.isFinite(preferred_duration_value) || preferred_duration_value < 1 || preferred_duration_value > 24) {
      return res.status(400).json({ message: 'Please select a valid preferred duration.' });
    }

    let resolvedCourseId = null;
    let resolvedCategoryName = category_name;
    let resolvedDepartmentName = department_name;
    let resolvedDepartmentId = department_id;
    if (course_id && !course_name) return res.status(400).json({ message: 'Please select a valid course.' });
    if (course_id) {
      const course = await getCourseIfExists(course_id);
      if (!course) return res.status(400).json({ message: 'Selected course was not found.' });
      if (String(course.availability || 'Available').toLowerCase() === 'unavailable') {
        return res.status(400).json({ message: 'This course is currently unavailable for new enquiries.' });
      }
      if (training_mode === 'Online' && Number(course.online_available) === 0) {
        return res.status(400).json({ message: 'Online mode is not available for this course.' });
      }
      if (training_mode === 'Offline' && Number(course.offline_available) === 0) {
        return res.status(400).json({ message: 'Offline mode is not available for this course.' });
      }
      resolvedCourseId = course.id;
      if (course_name && String(course_name).toLowerCase() !== String(course.name).toLowerCase()) {
        return res.status(400).json({ message: 'Selected course information did not match. Please refresh and try again.' });
      }
      course_name = course.name;
      if (resolvedDepartmentId && course.department_id && Number(resolvedDepartmentId) !== Number(course.department_id)) {
        return res.status(400).json({ message: 'Selected course does not belong to the selected department. Please select again.' });
      }
      if (resolvedDepartmentName && course.department_name && resolvedDepartmentName.toLowerCase() !== String(course.department_name).toLowerCase()) {
        return res.status(400).json({ message: 'Selected course does not belong to the selected department. Please select again.' });
      }
      if (!resolvedDepartmentId && course.department_id) resolvedDepartmentId = course.department_id;
      if (!resolvedDepartmentName) resolvedDepartmentName = course.department_name || department_name;
      if (!resolvedCategoryName) resolvedCategoryName = course.category === 'arts-science' ? 'Arts & Science' : 'Engineering';
      if (!category_id) category_id = course.category === 'arts-science' ? 2 : 1;
    }

    // Prevent accidental duplicate submissions (same mobile + course within 10 minutes)
    const [dups] = await pool.query(
      `SELECT id, enquiry_reference FROM student_enquiries
       WHERE mobile = ? AND course_name = ? AND created_at > (NOW() - INTERVAL 10 MINUTE)
       ORDER BY id DESC LIMIT 1`,
      [mobile, course_name]
    );
    if (dups.length > 0) {
      return res.status(409).json({
        message: 'An enquiry for this course was already submitted recently. Our team will contact you soon.',
        enquiry_reference: dups[0].enquiry_reference,
        duplicate: true,
      });
    }

    const enquiry_reference = makeRef();
    const [r] = await pool.query(
      `INSERT INTO student_enquiries
        (enquiry_reference, student_name, mobile, email, college_name, degree, department, year_of_study, category_id, category_name, department_id, department_name, course_id, course_name, training_mode, preferred_duration_type, preferred_duration_value, preferred_start_date, message, enquiry_status, is_read)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', 0)`,
      [enquiry_reference, student_name, mobile, email, college_name, degree, resolvedDepartmentName, year_of_study, category_id, resolvedCategoryName || null, resolvedDepartmentId, resolvedDepartmentName || null, resolvedCourseId, course_name, training_mode, preferred_duration_type, preferred_duration_value, preferred_start_date || null, message]
    );

    res.status(201).json({
      ok: true,
      message: 'Enquiry submitted successfully.',
      enquiry_reference,
      id: r.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit enquiry. Please try again.' });
  }
});

// ADMIN: unread count (for badge/polling) - must be before /:id
router.get('/unread-count', auth, async (req, res) => {
  try {
    const [[row]] = await pool.query("SELECT COUNT(*) AS count FROM student_enquiries WHERE is_read = 0 AND enquiry_status = 'New'");
    res.json({ count: row.count || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch unread count' });
  }
});

// ADMIN: export to Excel
router.get('/export', auth, async (req, res) => {
  try {
    const { status, department, category, course, course_name, training_mode, duration_type, from, to, q } = req.query;
    const { where, params } = buildFilters({ status, department, category, course: course || course_name, training_mode, duration_type, from, to, q });
    const [rows] = await pool.query(`SELECT * FROM student_enquiries ${where} ORDER BY created_at DESC`, params);

    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Enquiries');
    ws.columns = [
      { header: 'Enquiry Ref', key: 'enquiry_reference', width: 20 },
      { header: 'Student Name', key: 'student_name', width: 22 },
      { header: 'Mobile', key: 'mobile', width: 14 },
      { header: 'Email', key: 'email', width: 26 },
      { header: 'College', key: 'college_name', width: 24 },
      { header: 'Degree', key: 'degree', width: 12 },
      { header: 'Category', key: 'category_name', width: 16 },
      { header: 'Department', key: 'department', width: 18 },
      { header: 'Year of Study', key: 'year_of_study', width: 14 },
      { header: 'Course', key: 'course_name', width: 24 },
      { header: 'Training Mode', key: 'training_mode', width: 14 },
      { header: 'Preferred Duration', key: 'preferred_duration', width: 16 },
      { header: 'Preferred Start', key: 'preferred_start_date', width: 14 },
      { header: 'Status', key: 'enquiry_status', width: 12 },
      { header: 'Message', key: 'message', width: 30 },
      { header: 'Created At', key: 'created_at', width: 20 },
    ];
    ws.getRow(1).font = { bold: true };
    rows.forEach((r) => ws.addRow({
      ...r,
      preferred_duration: r.preferred_duration_value ? `${r.preferred_duration_value} ${r.preferred_duration_type === 'months' ? 'Month(s)' : 'Week(s)'}` : '',
      preferred_start_date: r.preferred_start_date ? new Date(r.preferred_start_date).toISOString().slice(0, 10) : '',
      created_at: r.created_at ? new Date(r.created_at).toLocaleString('en-IN') : '',
    }));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="s3-academy-enquiries-${Date.now()}.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to export enquiries' });
  }
});

function buildFilters({ status, department, category, course, training_mode, duration_type, from, to, q }) {
  const conds = [];
  const params = [];
  if (status && status !== 'all') { conds.push('enquiry_status = ?'); params.push(normalizeStatus(status) || status); }
  if (category && category !== 'all') { conds.push('(category_name = ? OR (? = "Engineering" AND department IN (SELECT name FROM departments WHERE category="engineering")) OR (? = "Arts & Science" AND department IN (SELECT name FROM departments WHERE category="arts-science")))'); params.push(category, category, category); }
  if (department && department !== 'all') { conds.push('department = ?'); params.push(department); }
  if (course && course !== 'all') { conds.push('course_name = ?'); params.push(course); }
  if (training_mode && training_mode !== 'all') { conds.push('training_mode = ?'); params.push(training_mode); }
  if (duration_type && duration_type !== 'all') { conds.push('preferred_duration_type = ?'); params.push(duration_type); }
  if (from) { conds.push('DATE(created_at) >= ?'); params.push(from); }
  if (to) { conds.push('DATE(created_at) <= ?'); params.push(to); }
  if (q) {
    conds.push('(student_name LIKE ? OR mobile LIKE ? OR email LIKE ? OR enquiry_reference LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like);
  }
  return { where: conds.length ? `WHERE ${conds.join(' AND ')}` : '', params };
}

// ADMIN: list enquiries (filters + pagination)
router.get('/', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '10', 10)));
    const offset = (page - 1) * limit;
    const { status, department, category, course, course_name, training_mode, duration_type, from, to, q } = req.query;
    const { where, params } = buildFilters({ status, department, category, course: course || course_name, training_mode, duration_type, from, to, q });

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM student_enquiries ${where}`, params);
    const [rows] = await pool.query(
      `SELECT * FROM student_enquiries ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // summary counts (overall, unfiltered)
    const [[counts]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(enquiry_status='New') AS newCount,
        SUM(enquiry_status='Contacted') AS contacted,
        SUM(enquiry_status='Interested') AS interested,
        SUM(enquiry_status='Joined') AS joined,
        SUM(enquiry_status='Closed') AS closed
      FROM student_enquiries
    `);

    res.json({
      data: rows,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      stats: {
        total: Number(counts.total || 0),
        new: Number(counts.newCount || 0),
        contacted: Number(counts.contacted || 0),
        interested: Number(counts.interested || 0),
        joined: Number(counts.joined || 0),
        closed: Number(counts.closed || 0),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch enquiries' });
  }
});

// ADMIN: get single enquiry
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM student_enquiries WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Enquiry not found' });
    // mark as read
    await pool.query('UPDATE student_enquiries SET is_read = 1 WHERE id = ?', [req.params.id]);
    res.json({ ...rows[0], is_read: 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch enquiry' });
  }
});

// ADMIN: update enquiry (edit details / status)
router.put('/:id', auth, async (req, res) => {
  try {
    const b = req.body || {};
    const status = b.enquiry_status || b.status;
    const normalized = status ? normalizeStatus(status) : null;
    if (status && !normalized) return res.status(400).json({ message: 'Invalid status' });

    // Build dynamic update
    const fields = [];
    const params = [];
    const map = {
      student_name: 'student_name',
      mobile: 'mobile',
      email: 'email',
      college_name: 'college_name',
      degree: 'degree',
      department: 'department',
      year_of_study: 'year_of_study',
      category_id: 'category_id',
      category_name: 'category_name',
      department_id: 'department_id',
      department_name: 'department_name',
      course_id: 'course_id',
      course_name: 'course_name',
      training_mode: 'training_mode',
      preferred_duration_type: 'preferred_duration_type',
      preferred_duration_value: 'preferred_duration_value',
      preferred_start_date: 'preferred_start_date',
      message: 'message',
    };
    for (const [k, col] of Object.entries(map)) {
      if (b[k] !== undefined) { fields.push(`${col} = ?`); params.push(b[k] === '' ? null : b[k]); }
    }
    // keep department/department_name in sync
    if (b.department_name !== undefined && b.department === undefined) { fields.push('department = ?'); params.push(b.department_name || null); }
    if (b.department !== undefined && b.department_name === undefined) { fields.push('department_name = ?'); params.push(b.department || null); }
    if (normalized) { fields.push('enquiry_status = ?'); params.push(normalized); }
    if (b.is_read !== undefined) { fields.push('is_read = ?'); params.push(b.is_read ? 1 : 0); }
    if (!fields.length) return res.status(400).json({ message: 'No fields to update' });

    params.push(req.params.id);
    await pool.query(`UPDATE student_enquiries SET ${fields.join(', ')} WHERE id = ?`, params);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update enquiry' });
  }
});

// ADMIN: patch status (compat)
router.patch('/:id', auth, async (req, res) => {
  try {
    const status = normalizeStatus(req.body?.status || req.body?.enquiry_status);
    if (!status) return res.status(400).json({ message: 'Invalid status' });
    await pool.query('UPDATE student_enquiries SET enquiry_status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update enquiry' });
  }
});

// ADMIN: delete
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM student_enquiries WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete enquiry' });
  }
});

module.exports = router;
