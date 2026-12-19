const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

async function safeCount(sql, params = []) {
  try {
    const [[row]] = await pool.query(sql, params);
    const key = Object.keys(row || {})[0];
    return Number(row?.[key] || 0);
  } catch (e) {
    return 0;
  }
}

router.get('/', auth, async (req, res) => {
  try {
    const departments = await safeCount('SELECT COUNT(*) AS c FROM departments');
    const courses = await safeCount('SELECT COUNT(*) AS c FROM courses');
    const programs = await safeCount('SELECT COUNT(*) AS c FROM programs');
    const testimonials = await safeCount('SELECT COUNT(*) AS c FROM testimonials');
    const webinars = await safeCount('SELECT COUNT(*) AS c FROM webinars');
    const upcomingWebinars = await safeCount("SELECT COUNT(*) AS c FROM webinars WHERE is_active=1 AND (webinar_date IS NULL OR webinar_date >= CURDATE())");
    const webinarApplications = await safeCount('SELECT COUNT(*) AS c FROM webinar_applications');
    const placedStudents = await safeCount('SELECT COUNT(*) AS c FROM placed_students');
    const blogs = await safeCount('SELECT COUNT(*) AS c FROM blogs');
    const galleryItems = await safeCount('SELECT COUNT(*) AS c FROM gallery_items');
    const banners = await safeCount('SELECT COUNT(*) AS c FROM banners');

    // Prefer student_enquiries (new), fall back to legacy enquiries
    let enquiryStats = { total: 0, new: 0, contacted: 0, interested: 0, joined: 0, closed: 0 };
    let recentEnquiries = [];
    try {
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
      enquiryStats = {
        total: Number(counts.total || 0),
        new: Number(counts.newCount || 0),
        contacted: Number(counts.contacted || 0),
        interested: Number(counts.interested || 0),
        joined: Number(counts.joined || 0),
        closed: Number(counts.closed || 0),
      };
      const [recent] = await pool.query(
        `SELECT id, enquiry_reference, student_name AS name, mobile, course_name AS interested_course, enquiry_status AS status, training_mode, created_at
         FROM student_enquiries ORDER BY created_at DESC LIMIT 5`
      );
      recentEnquiries = recent;
    } catch (e) {
      // fallback for legacy table
      const enquiries = await safeCount('SELECT COUNT(*) AS c FROM enquiries');
      const newEnquiries = await safeCount("SELECT COUNT(*) AS c FROM enquiries WHERE status='new'");
      enquiryStats = { total: enquiries, new: newEnquiries, contacted: 0, interested: 0, joined: 0, closed: 0 };
      try {
        const [recent] = await pool.query('SELECT id, name, mobile, interested_course, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 5');
        recentEnquiries = recent;
      } catch (_) { /* ignore */ }
    }

    res.json({
      stats: {
        departments,
        courses,
        programs,
        enquiries: enquiryStats.total,
        testimonials,
        newEnquiries: enquiryStats.new,
        enquiryBreakdown: enquiryStats,
        // new redesign stats
        webinars,
        upcomingWebinars,
        webinarApplications,
        placedStudents,
        blogs,
        galleryItems,
        banners,
      },
      recentEnquiries,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
});

module.exports = router;
