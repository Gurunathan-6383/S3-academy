import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import api from './api';
import Layout from './components/Layout';
import Home from './pages/Home';
import Engineering from './pages/Engineering';
import ArtsScience from './pages/ArtsScience';
import CourseDetails from './pages/CourseDetails';
import Contact from './pages/Contact';
import Enquiry from './pages/Enquiry';
import Courses from './pages/Courses';
import Webinars from './pages/Webinars';
import Placements from './pages/Placements';
import PlacedStudents from './pages/PlacedStudents';
import Gallery from './pages/Gallery';
import TestimonialsPage from './pages/Testimonials';
import Blogs from './pages/Blogs';
import BlogDetails from './pages/BlogDetails';

import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminCourses from './pages/admin/AdminCourses';
import AdminPrograms from './pages/admin/AdminPrograms';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminTestimonials from './pages/admin/AdminTestimonials';
import AdminSettings from './pages/admin/AdminSettings';
import AdminBanners from './pages/admin/AdminBanners';
import AdminWebinars from './pages/admin/AdminWebinars';
import AdminWebinarApplications from './pages/admin/AdminWebinarApplications';
import AdminPlacements from './pages/admin/AdminPlacements';
import AdminPlacedStudents from './pages/admin/AdminPlacedStudents';
import AdminGallery from './pages/admin/AdminGallery';
import AdminBlogs from './pages/admin/AdminBlogs';

const defaultSettings = {
  phone: '+91 94865 45660',
  email: 'hr@s3technologies.in',
  whatsapp: '+91 94865 45660',
  address: 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.',
};

function Protected({ children }) {
  const token = localStorage.getItem('s3_admin_token');
  if (!token) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  const [settings, setSettings] = useState(defaultSettings);

  const loadSettings = () => {
    api
      .get('/settings')
      .then((res) => {
        if (res.data && Object.keys(res.data).length > 0) {
          setSettings((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
  };

  useEffect(() => { loadSettings(); }, []);

  return (
    <Routes>
      <Route element={<Layout settings={settings} />}>
        <Route path="/" element={<Home settings={settings} />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:slug" element={<CourseDetails />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/engineering" element={<Engineering />} />
        <Route path="/arts-science" element={<ArtsScience />} />
        <Route path="/webinars" element={<Webinars />} />
        <Route path="/placements" element={<Placements settings={settings} />} />
        <Route path="/placed-students" element={<PlacedStudents />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/testimonials" element={<TestimonialsPage />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<BlogDetails />} />
        <Route path="/contact" element={<Contact settings={settings} />} />
        <Route path="/enquiry" element={<Enquiry settings={settings} />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <Protected>
            <AdminLayout onSettingsChange={loadSettings} />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="banners" element={<AdminBanners />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="webinars" element={<AdminWebinars />} />
        <Route path="webinar-applications" element={<AdminWebinarApplications />} />
        <Route path="placements" element={<AdminPlacements />} />
        <Route path="placed-students" element={<AdminPlacedStudents />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="blogs" element={<AdminBlogs />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="settings" element={<AdminSettings onSaved={loadSettings} />} />
        {/* Legacy kept */}
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="programs" element={<AdminPrograms />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
