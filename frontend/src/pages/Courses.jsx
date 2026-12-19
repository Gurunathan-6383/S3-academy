import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Monitor } from 'lucide-react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';

const REQUIRED = [
  'Python Programming – Basic & Advanced',
  'Python with AI & Machine Learning',
  'SPSS Training',
  'MATLAB Training',
  'Full Stack Development',
  'Digital Marketing',
];

const slugFallback = (name) => String(name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const IMG = {
  'python-programming-basic-advanced': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=80',
  'python-with-ai-machine-learning': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
  'spss-training': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
  'matlab-training': 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
  'full-stack-development': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80',
  'digital-marketing': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
};
const courseImage = (course) => {
  if (course.image) return getImageUrl(course.image);
  const s = slugFallback(course.slug || course.name);
  if (IMG[s]) return IMG[s];
  if (s.includes('python') && (s.includes('ai') || s.includes('ml') || s.includes('machine'))) return IMG['python-with-ai-machine-learning'];
  if (s.includes('python')) return IMG['python-programming-basic-advanced'];
  if (s.includes('full') && s.includes('stack')) return IMG['full-stack-development'];
  if (s.includes('digital')) return IMG['digital-marketing'];
  if (s.includes('spss') || s.includes('statistic')) return IMG['spss-training'];
  if (s.includes('matlab')) return IMG['matlab-training'];
  return 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80';
};

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/courses', { params: { include_unavailable: 1 } })
      .then((res) => {
        const all = Array.isArray(res.data) ? res.data : [];
        const byName = new Map(all.map((c) => [String(c.name).toLowerCase(), c]));
        // show required 6 in order, preferring DB records
        const ordered = REQUIRED.map((name) => byName.get(name.toLowerCase()) || { name, slug: slugFallback(name), short_description: 'Course details will be updated soon.', category: '' });
        // include any extra active courses after (optional, but harmless)
        setCourses(ordered);
      })
      .catch(() => setCourses(REQUIRED.map((name) => ({ name, slug: slugFallback(name), short_description: 'Course details will be updated soon.' }))))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Our Courses"
        title={<>Industry-relevant <span className="text-primary">training programs</span></>}
        description="Explore our practical, career-focused courses designed for students and professionals."
        breadcrumbs={[{ label: 'Courses' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const slug = course.slug || slugFallback(course.name);
                return (
                  <Reveal key={slug}>
                    <div className="card overflow-hidden h-full flex flex-col">
                      <div className="relative h-52 w-full overflow-hidden bg-[#F6F6F6]">
                        <img src={courseImage(course)} alt={course.name} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                      </div>
                      <div className="p-6 flex flex-col flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{course.category === 'arts-science' ? 'Arts & Science' : course.category === 'engineering' ? 'Engineering' : 'Professional Course'}</p>
                        <h2 className="mt-2 font-heading text-xl font-bold text-ink leading-snug">{course.name}</h2>
                        <p className="mt-3 text-sm text-muted leading-relaxed flex-1">{course.short_description || course.description || 'Practical training with expert guidance.'}</p>
                        <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
                          {course.duration && <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-primary" />{course.duration}</span>}
                          {course.mode && <span className="inline-flex items-center gap-1.5"><Monitor size={14} className="text-primary" />{course.mode}</span>}
                        </div>
                        <div className="mt-6 flex items-center justify-between gap-3">
                          <Link to={`/courses/${slug}`} className="btn-primary !px-4 !py-2.5">View Course</Link>
                          <Link to={course.id ? `/enquiry?courseId=${course.id}&course=${encodeURIComponent(course.name)}` : `/enquiry?course=${encodeURIComponent(course.name)}`} className="text-sm font-semibold text-primary inline-flex items-center gap-1 hover:text-primary-dark">Enroll <ArrowRight size={14} /></Link>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
