import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, MapPin, BookOpen, CheckCircle2, ArrowLeft, Monitor, Building2, FileText, Users, Wrench, GraduationCap, Award, Briefcase, BadgeCheck, Layers, ChevronDown } from 'lucide-react';
import api, { getImageUrl } from '../api';
import Reveal from '../components/Reveal';
import { getCourseContent } from '../data/courseContent';

const COURSE_IMAGES = {
  'full-stack-development': [
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  ],
  'python-programming-basic-advanced': [
    'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=1200&q=80',
  ],
  'python': [
    'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
  ],
  'python-with-ai-machine-learning': [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=80',
  ],
  'digital-marketing': [
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80',
  ],
  'spss-training': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  ],
  'statistical-analysis': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1543286386-713bdd548da4?auto=format&fit=crop&w=1200&q=80',
  ],
  'matlab-training': [
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=1200&q=80',
  ],
  'matlab': [
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=80',
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80',
  ],
};

function norm(s) { return String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
function pickImages(course) {
  // Admin-managed images take precedence (main image + additional images)
  const adminImages = [];
  if (course.image) adminImages.push(getImageUrl(course.image));
  const extra = parseList(course.images).map((img) => getImageUrl(img));
  for (const img of extra) if (img && !adminImages.includes(img)) adminImages.push(img);
  // Always include course-relevant professional fallbacks for richness
  const slug = norm(course.slug || course.name);
  const name = norm(course.name);
  let fallbacks = null;
  const candidates = [slug, name, ...Object.keys(COURSE_IMAGES)];
  for (const key of candidates) { if (COURSE_IMAGES[key]) { fallbacks = COURSE_IMAGES[key]; break; } }
  if (!fallbacks) {
    for (const [key, imgs] of Object.entries(COURSE_IMAGES)) {
      if (slug.includes(key) || key.includes(slug) || name.includes(key) || key.includes(name)) { fallbacks = imgs; break; }
    }
  }
  if (!fallbacks) {
    if (name.includes('python') && (name.includes('ai') || name.includes('ml') || name.includes('machine'))) fallbacks = COURSE_IMAGES['python-with-ai-machine-learning'];
    else if (name.includes('python')) fallbacks = COURSE_IMAGES['python-programming-basic-advanced'];
    else if (name.includes('full') && name.includes('stack')) fallbacks = COURSE_IMAGES['full-stack-development'];
    else if (name.includes('digital') && name.includes('market')) fallbacks = COURSE_IMAGES['digital-marketing'];
    else if (name.includes('spss') || name.includes('statistic')) fallbacks = COURSE_IMAGES['spss-training'];
    else if (name.includes('matlab')) fallbacks = COURSE_IMAGES['matlab-training'];
    else if (course.category === 'engineering') fallbacks = ['https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80','https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80'];
    else fallbacks = ['https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1600&q=80','https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80'];
  }
  const merged = [...adminImages];
  for (const img of fallbacks) if (img && !merged.includes(img)) merged.push(img);
  return merged.length ? merged : fallbacks;
}

function parseList(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  return String(val).split(/\r?\n/).map((s) => s.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
}
function parseFaq(val) {
  const lines = parseList(val);
  const out = [];
  for (const line of lines) {
    const parts = line.split(/\s*\|\s*|\s*::\s*/);
    if (parts.length >= 2) out.push({ q: parts[0].trim(), a: parts.slice(1).join(' ').trim() });
    else if (line.includes('?')) {
      const idx = line.indexOf('?');
      out.push({ q: line.slice(0, idx + 1).trim(), a: line.slice(idx + 1).trim().replace(/^[-:\s]+/, '') || 'Contact us for details.' });
    }
  }
  return out;
}

export default function CourseDetails() {
  const params = useParams();
  const id = params.slug || params.id;
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setNotFound(false);
    api.get(`/courses/${encodeURIComponent(id)}`)
      .then((r) => setCourse(r.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="min-h-[50vh] flex items-center justify-center"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>;
  }
  if (notFound || !course) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-heading text-2xl font-bold text-ink">Course not found</h1>
        <p className="text-muted">The course you're looking for may have been removed or is unavailable.</p>
        <Link to="/courses" className="btn-primary">Browse Courses</Link>
      </div>
    );
  }

  const rich = getCourseContent(course.name);
  const dbSyllabus = parseList(course.syllabus);
  const learnItems = parseList(course.what_you_learn).length ? parseList(course.what_you_learn) : (rich?.learn || []);
  // DB/admin syllabus is the source of truth; fallback only when DB has no syllabus
  const syllabusItems = dbSyllabus.length
    ? dbSyllabus.map((item, i) => {
        const raw = String(item).trim();
        // Prefer "Module X: Title - Detail" or "Module X: Detail"
        const m = raw.match(/^(Module\s*\d+\s*[:.)-]\s*[^:-]{2,80}?)(?:\s*[-:|]\s+)(.+)$/i);
        if (m) return { title: m[1].trim(), text: m[2].trim() };
        const m2 = raw.match(/^(Module\s*\d+\s*[:.)-]\s*)(.+)$/i);
        if (m2) return { title: m2[1].replace(/[:.)-]\s*$/, '').trim() || `Module ${i + 1}`, text: m2[2].trim() };
        const parts = raw.split(/\s*[|]\s+|\s+[-–—]\s+/);
        if (parts.length >= 2 && parts[0].length < 70) return { title: parts[0].trim(), text: parts.slice(1).join(' - ').trim() };
        return { title: `Module ${i + 1}`, text: raw };
      })
    : (rich?.modules || []);
  const benefits = parseList(course.benefits).length ? parseList(course.benefits) : (rich?.skills || ['Practical hands-on training', 'Career-focused guidance', 'Real-world project exposure', 'Expert trainer support']);
  const technologies = parseList(course.technologies);
  const projects = parseList(course.projects);
  const faqs = parseFaq(course.faq);
  const gallery = pickImages(course);
  const heroImage = gallery[0];
  const sideImage = gallery[1] || gallery[0];
  const extraImage = gallery[2] || gallery[0];
  const categoryName = course.category === 'arts-science' ? 'Arts & Science' : 'Engineering';
  const onlineAvailable = Number(course.online_available ?? 1) === 1;
  const offlineAvailable = Number(course.offline_available ?? 1) === 1;
  const level = course.level || 'Basic to Advanced';
  const certification = course.certification || 'Course completion certificate provided.';
  const placement = course.placement_support || 'Placement assistance and career guidance are available for eligible students.';

  const enquiryParams = new URLSearchParams({ courseId: String(course.id), course: course.name, department: course.department_name || '', category: categoryName });
  const enquiryTo = `/enquiry?${enquiryParams.toString()}`;

  const defaultFaqs = [
    { q: `Who can join ${course.name}?`, a: 'Students, freshers, and working professionals can join. Basic computer knowledge is helpful.' },
    { q: 'Is this available online and offline?', a: `${onlineAvailable ? 'Online' : ''}${onlineAvailable && offlineAvailable ? ' and ' : ''}${offlineAvailable ? 'Offline' : ''} training is available.`.trim() || 'Please contact us for available modes.' },
    { q: 'Will I get practical training?', a: 'Yes. The course includes hands-on practice, guided exercises, and practical project work where applicable.' },
    { q: 'How do I enroll?', a: 'Click Enquire Now and submit your details. Our team will contact you with batch and fee details.' },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative bg-[#141414] text-white">
        <div className="absolute inset-0">
          <img src={heroImage} alt={course.name} className="h-full w-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/90 to-[#111111]/50" />
        </div>
        <div className="container-wrap relative py-14 sm:py-18 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[12px] font-semibold tracking-wide uppercase text-[#FFBF8A]">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                {course.department_name || categoryName}
              </p>
              <h1 className="mt-5 font-heading text-4xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight">{course.name}</h1>
              <p className="mt-5 text-base sm:text-lg text-white/80 leading-8 max-w-xl">{course.short_description || course.description || 'Professional training with practical sessions and career support.'}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <MetaPill icon={Clock} label={course.duration || 'Flexible duration'} dark />
                <MetaPill icon={Layers} label={level} dark />
                <MetaPill icon={MapPin} label={course.mode || 'Online / Offline'} dark />
              </div>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to={enquiryTo} className="btn-primary !px-7 !py-3.5">Enquire Now</Link>
                <Link to="/courses" className="inline-flex items-center gap-2 rounded-md border border-white/25 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"><ArrowLeft size={16} /> All Courses</Link>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
                <img src={heroImage} alt={`${course.name} training`} className="w-full aspect-[16/10] object-cover" loading="eager" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <Reveal>
                <p className="section-label">Course Overview</p>
                <h2 className="section-heading mt-4">About <span>{course.name}</span></h2>
                <p className="mt-5 text-muted leading-8 whitespace-pre-line">{course.description || rich?.about || course.short_description || 'This course provides practical training to help students build useful skills and confidence.'}</p>
              </Reveal>

              {learnItems.length > 0 && (
                <Reveal className="mt-12">
                  <h3 className="font-heading text-2xl font-bold text-ink">What you will learn</h3>
                  <div className="mt-5 grid sm:grid-cols-2 gap-3">
                    {learnItems.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 rounded-xl border border-line bg-[#FCFCFC] p-4">
                        <CheckCircle2 size={18} className="text-primary mt-0.5 shrink-0" />
                        <span className="text-sm text-muted leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </Reveal>
              )}

              {syllabusItems.length > 0 && (
                <Reveal className="mt-12">
                  <h3 className="font-heading text-2xl font-bold text-ink flex items-center gap-2"><FileText size={22} className="text-primary" /> Syllabus & Modules</h3>
                  <div className="mt-5 space-y-4">
                    {syllabusItems.map((m, i) => (
                      <div key={i} className="rounded-xl border border-line bg-white p-5">
                        <div className="flex items-start gap-4">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary text-xs font-bold">{i + 1}</span>
                          <div>
                            <h4 className="font-heading font-bold text-ink">{m.title || `Module ${i + 1}`}</h4>
                            {m.text && <p className="mt-1 text-sm text-muted leading-relaxed">{m.text}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </Reveal>
              )}

              {technologies.length > 0 && (
                <Reveal className="mt-12">
                  <h3 className="font-heading text-2xl font-bold text-ink">Technologies / Tools Covered</h3>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {technologies.map((t, i) => <span key={i} className="px-4 py-2 rounded-full bg-primary-light text-primary text-sm font-medium border border-primary/10">{t}</span>)}
                  </div>
                </Reveal>
              )}

              <Reveal className="mt-12">
                <h3 className="font-heading text-2xl font-bold text-ink">Practical Training & Projects</h3>
                <p className="mt-4 text-muted leading-8 whitespace-pre-line">{course.projects || rich?.practical || `Practical training for ${course.name} includes guided exercises, hands-on assignments, and real-world practice. Students work on practical tasks and mini project activities to build confidence.`}</p>
                {projects.length > 0 && (
                  <ul className="mt-4 grid sm:grid-cols-2 gap-3">
                    {projects.map((p, i) => <li key={i} className="flex items-start gap-3 text-sm text-muted"><span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />{p}</li>)}
                  </ul>
                )}
              </Reveal>
            </div>

            {/* Sidebar */}
            <div className="lg:sticky lg:top-28 space-y-6">
              <div className="rounded-2xl border border-line bg-[#FFF9F2] p-6">
                <h3 className="font-heading text-xl font-bold text-ink">Course Details</h3>
                <div className="mt-5 space-y-4 text-sm">
                  <DetailRow icon={Clock} label="Duration" value={course.duration || 'Contact for details'} />
                  <DetailRow icon={Layers} label="Level" value={level} />
                  <DetailRow icon={Monitor} label="Mode" value={course.mode || 'Online / Offline'} />
                  <DetailRow icon={BookOpen} label="Category" value={categoryName} />
                  <DetailRow icon={BadgeCheck} label="Certification" value={certification} />
                </div>
                <Link to={enquiryTo} className="btn-primary w-full mt-6">Enquire Now</Link>
                <p className="text-xs text-muted mt-3 text-center">Get batch timing, fees & syllabus details.</p>
              </div>

              <div className="rounded-2xl overflow-hidden border border-line">
                <img src={sideImage} alt={`${course.name} visual`} className="w-full h-56 object-cover" loading="lazy" />
              </div>
            </div>
          </div>

          {/* Benefits / placement / mode */}
          <div className="mt-14 grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            <Reveal>
              <div className="card p-6 h-full">
                <div className="h-11 w-11 rounded-lg bg-primary-light text-primary flex items-center justify-center"><Award size={20} /></div>
                <h3 className="mt-4 font-heading text-xl font-bold text-ink">Course Benefits</h3>
                <ul className="mt-4 space-y-3">
                  {benefits.map((b, i) => <li key={i} className="flex items-start gap-3 text-sm text-muted"><CheckCircle2 size={16} className="text-primary mt-0.5 shrink-0" />{b}</li>)}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="card p-6 h-full">
                <div className="h-11 w-11 rounded-lg bg-primary-light text-primary flex items-center justify-center"><Briefcase size={20} /></div>
                <h3 className="mt-4 font-heading text-xl font-bold text-ink">Certification & Placement</h3>
                <p className="mt-4 text-sm text-muted leading-relaxed"><span className="font-semibold text-ink">Certification:</span> {certification}</p>
                <p className="mt-3 text-sm text-muted leading-relaxed"><span className="font-semibold text-ink">Placement Assistance:</span> {placement}</p>
                <p className="mt-4 text-xs text-muted">*Placement assistance is support-based and depends on student performance and opportunities.</p>
              </div>
            </Reveal>
            <Reveal delay={140}>
              <div className="card p-6 h-full">
                <div className="h-11 w-11 rounded-lg bg-primary-light text-primary flex items-center justify-center"><Users size={20} /></div>
                <h3 className="mt-4 font-heading text-xl font-bold text-ink">Who Can Join</h3>
                <p className="mt-4 text-sm text-muted leading-relaxed">{rich?.who || `Students, freshers, and job seekers who want practical skills in ${course.name} can join. Beginners are welcome.`}</p>
                <div className="mt-5 space-y-3">
                  <div className={`rounded-lg border p-3 ${onlineAvailable ? 'border-[#F2DFC9] bg-primary-light/30' : 'border-line opacity-60'}`}><p className="text-sm font-semibold text-ink flex items-center gap-2"><Monitor size={15} className="text-primary" /> Online Training</p><p className="text-xs text-muted mt-1">{onlineAvailable ? 'Available' : 'Not available'}</p></div>
                  <div className={`rounded-lg border p-3 ${offlineAvailable ? 'border-[#F2DFC9] bg-primary-light/30' : 'border-line opacity-60'}`}><p className="text-sm font-semibold text-ink flex items-center gap-2"><Building2 size={15} className="text-primary" /> Offline Training</p><p className="text-xs text-muted mt-1">{offlineAvailable ? 'Available at Madurai center' : 'Not available'}</p></div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Extra image + FAQ */}
          <div className="mt-14 grid lg:grid-cols-2 gap-8 items-start">
            <Reveal>
              <div className="rounded-2xl overflow-hidden border border-line">
                <img src={extraImage} alt={`${course.name} learning`} className="w-full h-[320px] sm:h-[380px] object-cover" loading="lazy" />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div>
                <p className="section-label">FAQ</p>
                <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-ink mt-4">Frequently asked <span className="text-primary">questions</span></h3>
                <div className="mt-6 space-y-3">
                  {(faqs.length ? faqs : defaultFaqs).map((f, i) => (
                    <FaqItem key={i} q={f.q} a={f.a} />
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-14 rounded-2xl bg-[#171717] text-white p-8 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wide">Ready to start?</p>
              <h3 className="font-heading text-2xl sm:text-3xl font-extrabold mt-2">Enroll in {course.name}</h3>
              <p className="text-white/75 mt-2">Get course details, schedule, and guidance from our team.</p>
            </div>
            <Link to={enquiryTo} className="btn-primary !px-8 !py-3.5 shrink-0">Enquire Now</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetaPill({ icon: Icon, label, dark }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${dark ? 'bg-white/10 border border-white/10 text-white/90' : 'bg-primary-light border border-[#F5E0CC] text-ink'}`}>
      <Icon size={15} className={dark ? 'text-[#FFBF8A]' : 'text-primary'} /> {label}
    </span>
  );
}

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={17} className="text-primary mt-0.5 shrink-0" />
      <div><p className="text-xs text-muted uppercase tracking-wide">{label}</p><p className="text-sm font-medium text-ink mt-0.5">{value}</p></div>
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line bg-white">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full flex items-center justify-between gap-4 p-4 text-left">
        <span className="font-semibold text-ink text-sm sm:text-base">{q}</span>
        <ChevronDown size={18} className={`text-primary shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="px-4 pb-4 text-sm text-muted leading-relaxed">{a}</div>}
    </div>
  );
}
