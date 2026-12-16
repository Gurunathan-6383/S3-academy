import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, MapPin, BookOpen, CheckCircle2, ArrowLeft, Monitor, Building2, FileText, Users, Wrench, GraduationCap } from 'lucide-react';
import api from '../api';
import PageBanner from '../components/PageBanner';
import { getCourseContent } from '../data/courseContent';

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

  const rich = getCourseContent(course.name);
  const dbLearn = parseList(course.what_you_learn);
  const dbSyllabus = parseList(course.syllabus);
  const learnItems = mergeUnique(rich?.learn || [], dbLearn);
  const syllabus = rich?.modules?.length
    ? rich.modules
    : dbSyllabus.map((item, i) => ({ title: `Module ${i + 1}`, text: item }));

  const aboutText = rich?.about || course.description || course.short_description || 'This course provides practical, hands-on training to help students build strong skills and confidence.';
  const descriptionText = rich?.description || course.description || '';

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

      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap max-w-4xl">
          <div className="flex flex-wrap gap-3">
            <MetaPill icon={Building2} label={`Department: ${course.department_name || categoryName}`} />
            {course.duration && <MetaPill icon={Clock} label={`Actual Duration: ${course.duration}`} />}
            <MetaPill icon={MapPin} label={course.mode || 'Offline / Online'} />
            <MetaPill icon={BookOpen} label={categoryName} />
          </div>

          <ContentSection title="About This Course">
            <p className="text-muted leading-relaxed whitespace-pre-line">{aboutText}</p>
          </ContentSection>

          {descriptionText && (
            <ContentSection title="Course Description">
              <p className="text-muted leading-relaxed whitespace-pre-line">{descriptionText}</p>
            </ContentSection>
          )}

          {learnItems.length > 0 && (
            <ContentSection title="What Students Will Learn">
              <ul className="grid gap-3 sm:grid-cols-2">
                {learnItems.map((item, i) => (
                  <li key={i} className="rounded-lg border border-line bg-[#FCFCFC] px-4 py-3 flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" />
                    <span className="text-sm text-muted leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </ContentSection>
          )}

          <ContentSection title="Practical Training">
            <p className="text-muted leading-relaxed whitespace-pre-line">
              {rich?.practical || `Practical training for ${course.name} is conducted through guided exercises, demonstrations and assignments. Students apply each topic in lab-style sessions and complete a short project activity where relevant.`}
            </p>
          </ContentSection>

          {syllabus.length > 0 && (
            <ContentSection title="Course Modules / Syllabus" icon={FileText}>
              <div className="space-y-4">
                {syllabus.map((m, i) => (
                  <div key={i} className="rounded-xl border border-line bg-white p-5">
                    <div className="flex items-start gap-4">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary text-xs font-bold">{i + 1}</span>
                      <div>
                        <h3 className="font-heading font-bold text-ink">{m.title}</h3>
                        <p className="mt-1 text-sm text-muted leading-relaxed">{m.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ContentSection>
          )}

          <ContentSection title="Who Can Join This Course?" icon={Users}>
            <p className="text-muted leading-relaxed">
              {rich?.who || `This course is suitable for ${categoryName} students at beginner to intermediate level. Beginners can join, and prior knowledge is not mandatory unless specifically required for the subject.`}
            </p>
          </ContentSection>

          <ContentSection title="Skills You Will Gain" icon={Wrench}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {(rich?.skills || [`Practical understanding of ${course.name}`, 'Academic project support', 'Clear documentation and presentation habits']).map((skill, i) => (
                <li key={i} className="rounded-lg border border-line bg-primary-light/30 px-4 py-3 flex items-start gap-3">
                  <GraduationCap size={18} className="text-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-ink leading-relaxed">{skill}</span>
                </li>
              ))}
            </ul>
          </ContentSection>

          <div className="mt-10 rounded-xl border border-line bg-primary-light/40 p-6">
            <h3 className="font-heading font-bold text-ink mb-4">Training Mode Availability</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className={`rounded-lg border bg-white p-4 ${onlineAvailable ? 'border-[#F2DFC9]' : 'border-line opacity-60'}`}>
                <div className="flex items-center gap-2 text-ink font-semibold">
                  <Monitor size={16} className="text-primary" /> Online Classes
                </div>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Learn remotely with trainer guidance and interactive sessions. Online learners can ask questions during live sessions and practise tasks at their own pace.
                </p>
              </div>
              <div className={`rounded-lg border bg-white p-4 ${offlineAvailable ? 'border-[#F2DFC9]' : 'border-line opacity-60'}`}>
                <div className="flex items-center gap-2 text-ink font-semibold">
                  <Building2 size={16} className="text-primary" /> Offline Classes
                </div>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  Attend in-person training with direct trainer interaction and practical guidance. Offline sessions include demonstrations, hands-on exercises and immediate doubt clearing.
                </p>
              </div>
            </div>
            <p className="text-sm text-muted mt-4">You can select your preferred training mode on the enquiry page.</p>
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

function ContentSection({ title, icon: Icon, children }) {
  return (
    <div className="mt-10">
      <h2 className="font-heading text-2xl font-bold text-ink flex items-center gap-2">
        {Icon && <Icon size={22} className="text-primary" />} {title}
      </h2>
      <div className="mt-4">{children}</div>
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
    .map((s) => s.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
}

function mergeUnique(base, extra) {
  const seen = new Set();
  const result = [];
  for (const item of [...base, ...extra]) {
    const k = String(item || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    result.push(item);
  }
  return result;
}
