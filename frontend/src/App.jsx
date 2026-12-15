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

import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminDepartments from './pages/admin/AdminDepartments';
import AdminCourses from './pages/admin/AdminCourses';
import AdminPrograms from './pages/admin/AdminPrograms';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminTestimonials from './pages/admin/AdminTestimonials';
import AdminSettings from './pages/admin/AdminSettings';

const defaultSettings = {
  phone: '',
  email: '',
  whatsapp: '',
  address: 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.',
  working_hours: 'Monday - Saturday: 9:00 AM - 7:00 PM',
};

function Protected({ children }) {
  const token = localStorage.getItem('s3_admin_token');
  if (!token) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  const [settings, setSettings] = useState(defaultSettings);

  const loadSettings = () => {
    api.get('/settings').then((r) => {
      if (r.data && Object.keys(r.data).length) setSettings((s) => ({ ...s, ...r.data }));
    }).catch(() => {});
  };

  useEffect(() => { loadSettings(); }, []);

  return (
    <Routes>
      <Route element={<Layout settings={settings} />}>
        <Route path="/" element={<Home settings={settings} />} />
        <Route path="/engineering" element={<Engineering />} />
        <Route path="/arts-science" element={<ArtsScience />} />
        <Route path="/course/:id" element={<CourseDetails />} />
        <Route path="/contact" element={<Contact settings={settings} />} />
        <Route path="/enquiry" element={<Enquiry settings={settings} />} />
        <Route path="/training-programs" element={<Navigate to="/" replace />} />
        <Route path="/about" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<Protected><AdminLayout onSettingsChange={loadSettings} /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="programs" element={<AdminPrograms />} />
        <Route path="enquiries" element={<AdminEnquiries />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="settings" element={<AdminSettings onSaved={loadSettings} />} />
      </Route>
    </Routes>
  );
}

function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
      <p className="text-primary font-semibold mb-2">404</p>
      <h1 className="font-heading text-3xl font-extrabold text-ink">Page not found</h1>
      <p className="mt-3 text-muted">The page you're looking for doesn't exist.</p>
      <a href="/" className="btn-primary mt-6">Go Home</a>
    </div>
  );
}
