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

// Public: apply for webinar
router.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    const webinar_id = b.webinar_id ? Number(b.webinar_id) : null;
    const student_name = String(b.student_name || b.name || '').trim();
    const mobile = String(b.mobile || '').trim();
    const email = String(b.email || '').trim().toLowerCase();

    if (!student_name) return res.status(400).json({ message: 'Student name is required.' });
    if (!mobile) return res.status(400).json({ message: 'Mobile number is required.' });
    if (!email) return res.status(400).json({ message: 'Email is required.' });
    if (!isValidMobile(mobile)) return res.status(400).json({ message: 'Please enter a valid 10-digit mobile number.' });
    if (!isValidEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address.' });

    let webinar = null;
    if (webinar_id) {
      const [rows] = await pool.query('SELECT * FROM webinars WHERE id = ? LIMIT 1', [webinar_id]);
      webinar = rows[0] || null;
      if (!webinar) return res.status(404).json({ message: 'Selected webinar was not found.' });
      if (Number(webinar.is_active) !== 1) return res.status(400).json({ message: 'This webinar is not currently active.' });
      if (String(webinar.registration_status) !== 'open') return res.status(400).json({ message: 'Registration for this webinar is closed.' });
    }

    // Prevent duplicates for same webinar + mobile/email
    if (webinar_id) {
      const [dups] = await pool.query(
        `SELECT id FROM webinar_applications WHERE webinar_id = ? AND (mobile = ? OR LOWER(email) = ?) LIMIT 1`,
        [webinar_id, mobile, email]
      );
      if (dups.length) {
        return res.status(409).json({ message: 'You have already applied for this webinar with this mobile number or email.', duplicate: true });
      }
    }

    const webinar_topic = String(b.webinar_topic || webinar?.title || '').trim() || null;
    const speaker_name = String(b.speaker_name || webinar?.speaker_name || '').trim() || null;
    const webinar_date = String(b.webinar_date || (webinar?.webinar_date ? new Date(webinar.webinar_date).toISOString().slice(0, 10) : '') || '').trim() || null;
    const webinar_time = String(b.webinar_time || webinar?.start_time || '').trim() || null;
    const duration = String(b.duration || webinar?.duration || '').trim() || null;

    const [r] = await pool.query(
      `INSERT INTO webinar_applications (webinar_id, webinar_topic, speaker_name, webinar_date, webinar_time, duration, student_name, mobile, email)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [webinar_id, webinar_topic, speaker_name, webinar_date, webinar_time, duration, student_name, mobile, email]
    );

    res.status(201).json({ ok: true, id: r.insertId, message: 'Application submitted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to submit webinar application. Please try again.' });
  }
});

// Admin: list applications
router.get('/', auth, async (req, res) => {
  try {
    const { webinar_id, q } = req.query;
    const where = [];
    const params = [];
    if (webinar_id) { where.push('webinar_id = ?'); params.push(Number(webinar_id)); }
    if (q) {
      where.push('(student_name LIKE ? OR mobile LIKE ? OR email LIKE ? OR webinar_topic LIKE ?)');
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    const sql = `SELECT * FROM webinar_applications ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC, id DESC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch webinar applications' });
  }
});

// Admin: export
router.get('/export', auth, async (req, res) => {
  try {
    const { webinar_id } = req.query;
    const params = [];
    let where = '';
    if (webinar_id) { where = 'WHERE webinar_id = ?'; params.push(Number(webinar_id)); }
    const [rows] = await pool.query(`SELECT * FROM webinar_applications ${where} ORDER BY created_at DESC`, params);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Webinar Applications');
    ws.columns = [
      { header: 'ID', key: 'id', width: 8 },
      { header: 'Webinar Topic', key: 'webinar_topic', width: 30 },
      { header: 'Speaker', key: 'speaker_name', width: 20 },
      { header: 'Date', key: 'webinar_date', width: 14 },
      { header: 'Time', key: 'webinar_time', width: 14 },
      { header: 'Duration', key: 'duration', width: 12 },
      { header: 'Student Name', key: 'student_name', width: 22 },
      { header: 'Mobile', key: 'mobile', width: 14 },
      { header: 'Email', key: 'email', width: 26 },
      { header: 'Applied At', key: 'created_at', width: 20 },
    ];
    ws.getRow(1).font = { bold: true };
    rows.forEach((r) => ws.addRow({ ...r, created_at: r.created_at ? new Date(r.created_at).toLocaleString('en-IN') : '' }));
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="webinar-applications-${Date.now()}.xlsx"`);
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to export webinar applications' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM webinar_applications WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete application' });
  }
});

module.exports = router;
