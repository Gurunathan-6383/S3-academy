import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, MapPin, BookOpen, CheckCircle2, ArrowLeft, Monitor, Building2, FileText } from 'lucide-react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';

const fallbackImg = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1600&auto=format&fit=crop';

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/courses/${id}`)
      .then((r) => setCourse(r.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-heading text-2xl font-bold text-ink">Course not found</h1>
        <p className="text-muted">The course you're looking for may have been removed or is unavailable.</p>
        <Link to="/engineering" className="btn-primary">Browse Courses</Link>
      </div>
    );
  }

  const img = getImageUrl(course.image) || fallbackImg;
  const learnItems = parseList(course.what_you_learn);
  const syllabusItems = parseList(course.syllabus);
  const categoryName = course.category === 'arts-science' ? 'Arts & Science' : 'Engineering';
  const backTo = course.category === 'arts-science' ? '/arts-science' : '/engineering';
  const onlineAvailable = Number(course.online_available ?? 1) === 1;
  const offlineAvailable = Number(course.offline_available ?? 1) === 1;

  const enquiryParams = new URLSearchParams({
    courseId: String(course.id),
    course: course.name,
    department: course.department_name || '',
    category: categoryName,
  });
  const enquiryTo = `/enquiry?${enquiryParams.toString()}`;

  return (
    <div>
      <PageBanner
        eyebrow={course.department_name || categoryName}
        title={course.name}
        description={course.short_description || 'Practical training designed to build real-world skills.'}
        breadcrumbs={[
          { label: categoryName, to: backTo },
          { label: course.name },
        ]}
      />

      <section className="py-16 bg-white">
        <div className="container-wrap max-w-4xl">
          <div className="rounded-2xl overflow-hidden border border-line bg-[#F7F3EF]">
            <img
              src={img}
              alt={course.name}
              className="w-full h-[280px] sm:h-[420px] object-cover"
              onError={(e) => { e.currentTarget.src = fallbackImg; }}
            />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <MetaPill icon={Building2} label={`Department: ${course.department_name || categoryName}`} />
            {course.duration && <MetaPill icon={Clock} label={`Actual Duration: ${course.duration}`} />}
            <MetaPill icon={MapPin} label={course.mode || 'Offline / Online'} />
            <MetaPill icon={BookOpen} label={categoryName} />
          </div>

          <div className="mt-10">
            <h2 className="font-heading text-2xl font-bold text-ink">About this course</h2>
            <p className="mt-4 text-muted leading-relaxed whitespace-pre-line">
              {course.short_description || course.description || 'This course provides practical, hands-on training to help students build strong skills and confidence.'}
            </p>
          </div>

          {course.description && (
            <div className="mt-8">
              <h2 className="font-heading text-2xl font-bold text-ink">Course Description</h2>
              <p className="mt-4 text-muted leading-relaxed whitespace-pre-line">{course.description}</p>
            </div>
          )}

          {learnItems.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-2xl font-bold text-ink">What Students Will Learn</h2>
              <ul className="mt-5 grid sm:grid-cols-2 gap-3">
                {learnItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted">
                    <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {syllabusItems.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-2xl font-bold text-ink flex items-center gap-2">
                <FileText size={22} className="text-primary" /> Course Syllabus
              </h2>
              <div className="mt-5 space-y-3">
                {syllabusItems.map((item, i) => (
                  <div key={i} className="flex items-start gap-4 rounded-lg border border-line bg-[#FCFCFC] px-4 py-3">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary text-xs font-bold">{i + 1}</span>
                    <p className="text-sm text-muted leading-relaxed pt-0.5">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-10 rounded-xl border border-line bg-primary-light/40 p-6">
            <h3 className="font-heading font-bold text-ink mb-3">Training Mode Availability</h3>
            <div className="flex flex-wrap gap-3">
              <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm border ${onlineAvailable ? 'bg-white border-[#F2DFC9] text-ink' : 'bg-[#F7F7F7] border-line text-muted line-through'}`}>
                <Monitor size={15} className={onlineAvailable ? 'text-primary' : 'text-muted'} /> Online Classes
              </span>
              <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm border ${offlineAvailable ? 'bg-white border-[#F2DFC9] text-ink' : 'bg-[#F7F7F7] border-line text-muted line-through'}`}>
                <Building2 size={15} className={offlineAvailable ? 'text-primary' : 'text-muted'} /> Offline Classes
              </span>
            </div>
            <p className="text-xs text-muted mt-3">You can select your preferred training mode on the enquiry page.</p>
          </div>

          <div className="mt-10 pt-8 border-t border-line flex items-center justify-between gap-4 flex-wrap">
            <Link to={backTo} className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary transition-colors">
              <ArrowLeft size={16} /> Back to {categoryName}
            </Link>
            <Link to={enquiryTo} className="btn-primary">Enquire Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetaPill({ icon: Icon, label }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-primary-light border border-[#F5E0CC] px-4 py-2 text-sm text-ink">
      <Icon size={15} className="text-primary" /> {label}
    </span>
  );
}

function parseList(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  return String(val)
    .split(/\r?\n/)
    .map((s) => s.replace(/^[-*•]\s*/, '').trim())
    .filter(Boolean);
}
