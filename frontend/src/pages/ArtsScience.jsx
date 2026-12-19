import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FlaskConical, Briefcase, BookOpen } from 'lucide-react';
import api from '../api';
import PageBanner from '../components/PageBanner';
import CourseCard from '../components/CourseCard';
import Reveal from '../components/Reveal';
import CountUp from '../components/CountUp';

const ICONS = {
  Science: FlaskConical,
  Management: Briefcase,
  Literature: BookOpen,
};

const ARTS_SCIENCE_CATEGORIES = [
  {
    name: 'Science',
    description: 'Computer science, applications, mathematics, physics, chemistry and other science programs.',
    courses: ['B.Sc Computer Science', 'BCA', 'M.Sc Computer Science', 'B.Sc Mathematics', 'B.Sc Physics', 'B.Sc Chemistry'],
  },
  {
    name: 'Management',
    description: 'Management, commerce, business and statistical analysis programs.',
    courses: ['BBA', 'MBA', 'B.Com', 'M.Com', 'Statistical Analysis', 'SPSS Training', 'PLS-SEM', 'R Programming'],
  },
  {
    name: 'Literature',
    description: 'English, language, communication and literature programs.',
    courses: ['BA English', 'English Communication', 'Academic Writing'],
  },
];

const ORDER = new Map(ARTS_SCIENCE_CATEGORIES.map((d, i) => [d.name.toLowerCase(), i]));
const ALLOWED = new Set(ARTS_SCIENCE_CATEGORIES.map((d) => d.name.toLowerCase()));

function normalizeDept(name) {
  const n = String(name || '').trim().toLowerCase();
  if (n === 'arts') return 'literature';
  return n;
}

export default function ArtsScience() {
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/departments?category=arts-science'),
      api.get('/courses?category=arts-science'),
    ])
      .then(([d, c]) => {
        setDepartments(d.data || []);
        setCourses(c.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const liveDepts = departments
    .filter((d) => ALLOWED.has(normalizeDept(d.name)))
    .map((d) => {
      const canonical = ARTS_SCIENCE_CATEGORIES.find((x) => x.name.toLowerCase() === normalizeDept(d.name));
      return canonical ? { ...d, name: canonical.name, description: d.description || canonical.description } : d;
    })
    .sort((a, b) => (ORDER.get(normalizeDept(a.name)) ?? 99) - (ORDER.get(normalizeDept(b.name)) ?? 99));

  const useFallback = !loading && liveDepts.length === 0;
  const displayDepts = useFallback ? ARTS_SCIENCE_CATEGORIES : liveDepts;

  return (
    <div>
      <PageBanner
        title="Arts & Science"
        highlight="Departments"
        description="Skill development programs designed for Arts & Science college students across Science, Management and Literature."
        breadcrumbs={[{ label: 'Arts & Science' }]}
      />

      <section className="py-16 bg-white">
        <div className="container-wrap">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayDepts.map((d, i) => {
              const Icon = ICONS[d.name] || BookOpen;
              const id = slug(d.name);
              const count = useFallback ? d.courses.length : courses.filter((c) => c.department_id === d.id).length;
              return (
                <Reveal key={d.name} delay={i * 90}>
                  <a href={`#${id}`} className="group block rounded-xl border border-line bg-white p-6 hover:border-primary/30 hover:shadow-[0_10px_30px_rgba(244,123,32,0.06)] hover:-translate-y-1 transition-all duration-300 h-full">
                    <div className="h-11 w-11 rounded-lg bg-primary-light text-primary flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon size={20} />
                    </div>
                    <h3 className="font-heading font-bold text-ink text-lg">{d.name}</h3>
                    <p className="text-sm text-muted mt-2 leading-relaxed">{d.description}</p>
                    <p className="text-xs font-semibold text-primary mt-4"><CountUp end={count} /> courses</p>
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {displayDepts.map((dept, idx) => {
        const deptCourses = useFallback ? [] : courses.filter((c) => c.department_id === dept.id);
        const Icon = ICONS[dept.name] || BookOpen;
        const id = slug(dept.name);
        return (
          <section key={dept.name} id={id} className={`py-16 ${idx % 2 === 0 ? 'bg-primary-light/30 border-y border-[#F5EAE0]' : 'bg-white'}`}>
            <div className="container-wrap">
              <Reveal className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="section-label mb-2">Category</p>
                    <h2 className="font-heading text-3xl font-extrabold text-ink">{dept.name}</h2>
                    <p className="mt-2 text-muted max-w-2xl">{dept.description || `Programs for ${dept.name} students.`}</p>
                  </div>
                </div>
                <Link to="/enquiry" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark self-start group/link">
                  Enquire now <ArrowRight size={15} className="transition-transform duration-200 group-hover/link:translate-x-1" />
                </Link>
              </Reveal>

              {useFallback ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {dept.courses.map((name, i) => (
                    <Reveal key={name} delay={i * 70}>
                      <Link to="/enquiry" className="bg-white border border-line rounded-xl p-5 hover:border-primary/30 hover:shadow-sm hover:-translate-y-1 transition-all duration-300 group block h-full">
                        <div className="h-2 w-2 rounded-full bg-primary mb-3" />
                        <h3 className="font-heading font-bold text-ink group-hover:text-primary transition-colors">{name}</h3>
                        <p className="text-xs text-muted mt-1.5">Skill development program</p>
                        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">Enquire Now <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-1" /></span>
                      </Link>
                    </Reveal>
                  ))}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {deptCourses.length > 0 ? deptCourses.map((c, i) => (
                    <Reveal key={c.id} delay={i * 90}>
                      <CourseCard course={c} />
                    </Reveal>
                  )) : (
                    <p className="text-muted text-sm col-span-full">Programs for this category will be added soon.</p>
                  )}
                </div>
              )}
            </div>
          </section>
        );
      })}

      <section className="py-16 bg-white">
        <div className="container-wrap">
          <Reveal>
            <div className="rounded-2xl bg-primary-light border border-[#F2E2D2] p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-ink">Looking for the right program?</h2>
                <p className="mt-2 text-muted">Share your degree and interest — we'll guide you to the right training.</p>
              </div>
              <Link to="/enquiry" className="btn-primary shrink-0">Enquire Now <ArrowRight size={16} /></Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }
