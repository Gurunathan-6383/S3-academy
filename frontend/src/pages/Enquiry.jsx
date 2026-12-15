import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, LoaderCircle } from 'lucide-react';
import api from '../api';
import PageBanner from '../components/PageBanner';
import EnquiryForm from '../components/EnquiryForm';

export default function Enquiry({ settings }) {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('courseId') || searchParams.get('course_id') || '';
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(Boolean(courseId));
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    if (!courseId) {
      setCourse(null);
      setLoading(false);
      setError('');
      return () => { mounted = false; };
    }

    setLoading(true);
    setError('');
    api.get(`/courses/${courseId}`)
      .then(({ data }) => { if (mounted) setCourse(data); })
      .catch((err) => {
        if (!mounted) return;
        setCourse(null);
        setError(err.response?.data?.message || 'The selected course could not be loaded. Please choose a course from the general enquiry form.');
      })
      .finally(() => { if (mounted) setLoading(false); });

    return () => { mounted = false; };
  }, [courseId]);

  const locked = Boolean(course);
  const categoryName = course
    ? (course.category === 'arts-science' ? 'Arts & Science' : 'Engineering')
    : (searchParams.get('category') || '');
  const categoryId = course
    ? (course.effective_category_id || course.category_id || (course.category === 'arts-science' ? 2 : 1))
    : '';
  const onlineAvailable = Number(course?.online_available ?? 1) === 1;
  const offlineAvailable = Number(course?.offline_available ?? 1) === 1;
  const courseMode = onlineAvailable && offlineAvailable ? 'both' : onlineAvailable ? 'online' : 'offline';
  const unavailable = course && String(course.availability || 'Available').toLowerCase() === 'unavailable';

  return (
    <div>
      <PageBanner
        eyebrow="Student Enquiry"
        title="Enquire"
        highlight="Now"
        description={locked
          ? `Complete your enquiry for ${course.name}. Your course details are already selected.`
          : 'Select your course interest and share your details. Our team will contact you soon.'}
        breadcrumbs={[{ label: 'Enquiry' }]}
      />

      <section className="py-16 bg-white">
        <div className="container-wrap max-w-3xl">
          {loading && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-white py-20">
              <LoaderCircle size={28} className="animate-spin text-primary" />
              <p className="text-sm text-muted">Loading selected course...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-[#F2DADA] bg-[#FFF5F5] p-6 text-sm text-[#B33A3A]">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Unable to load the selected course</p>
                  <p className="mt-1">{error}</p>
                  <Link to="/enquiry" className="btn-primary mt-4">Open General Enquiry Form</Link>
                </div>
              </div>
            </div>
          )}

          {!loading && !error && (
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_10px_40px_rgba(23,23,23,0.04)]">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
                <div>
                  <p className="section-label mb-2">{locked ? 'Course Enquiry' : 'General Enquiry'}</p>
                  <h2 className="font-heading text-2xl font-bold text-ink">
                    {locked ? course.name : 'Student Enquiry Form'}
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {locked
                      ? 'Category, department and course are already selected for you.'
                      : 'Choose your category, department and interested course below.'}
                  </p>
                </div>
                {locked && (
                  <Link
                    to={`/course/${course.id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary transition-colors"
                  >
                    <ArrowLeft size={16} /> Back to Course
                  </Link>
                )}
              </div>

              {locked && unavailable && (
                <div className="mb-6 rounded-lg border border-[#F2DADA] bg-[#FFF5F5] px-4 py-3 text-sm text-[#B33A3A]">
                  This course is currently unavailable for new batches. You may still send an enquiry and our team will follow up.
                </div>
              )}

              <EnquiryForm
                settings={settings}
                lockedCourse={locked}
                courseId={course?.id || ''}
                courseName={course?.name || ''}
                departmentId={course?.department_id || ''}
                departmentName={course?.department_name || ''}
                categoryId={categoryId}
                categoryName={categoryName}
                courseMode={courseMode}
                generalMode={!locked}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
