import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wrench, Users, Target, Lightbulb, GraduationCap, CheckCircle2, Star, Quote } from 'lucide-react';
import api from '../api';
import CourseCard from '../components/CourseCard';

const heroImg = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1600&auto=format&fit=crop';
const engImg = 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=1200&auto=format&fit=crop';
const artsImg = 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop';

const whyFeatures = [
  { icon: Wrench, title: 'Practical Learning', desc: 'Hands-on sessions that help you understand concepts by actually doing them.' },
  { icon: Target, title: 'Industry-Oriented Training', desc: 'Curriculum designed around the skills that matter in real workplaces.' },
  { icon: Lightbulb, title: 'Project-Based Learning', desc: 'Build real projects that strengthen your confidence and portfolio.' },
  { icon: Users, title: 'Student Support', desc: 'Friendly guidance and support at every step of your learning journey.' },
];

const fallbackTestimonials = [
  { name: 'Priya S.', course: 'Python Programming', message: 'The classes were very practical and easy to follow. I gained confidence to build my own small projects.', rating: 5 },
  { name: 'Karthik R.', course: 'Full Stack Development', message: 'Good teaching and clear explanations. The project sessions helped me understand how real applications work.', rating: 5 },
  { name: 'Divya M.', course: 'AutoCAD', message: 'The trainer explained every concept patiently. The hands-on practice made learning much easier.', rating: 5 },
];

export default function Home({ settings }) {
  const [courses, setCourses] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    api.get('/courses?featured=1').then((r) => setCourses(r.data || [])).catch(() => {});
    api.get('/testimonials').then((r) => setTestimonials(r.data || [])).catch(() => {});
  }, []);

  const showTestimonials = testimonials.length > 0 ? testimonials : fallbackTestimonials;

  return (
    <div>
      {/* Hero */}
      <section className="bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary-light/40 hidden lg:block" style={{ clipPath: 'polygon(12% 0, 100% 0, 100% 100%, 0% 100%)' }} />
        <div className="container-wrap relative py-16 sm:py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-xl">
            <p className="section-label mb-5">Engineering &amp; Arts &amp; Science Training</p>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.1] text-ink">
              {settings?.hero_title ? (
                <span>{settings.hero_title}</span>
              ) : (
                <>
                  Build Your <span className="text-primary">Skills.</span>
                  <br />
                  Shape Your <span className="text-primary">Future.</span>
                </>
              )}
            </h1>
            <p className="mt-6 text-lg text-muted leading-relaxed max-w-lg">
              {settings?.hero_subtitle || 'Practical training and skill development programs for Engineering and Arts & Science students.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/engineering" className="btn-primary">
                Explore Courses <ArrowRight size={16} />
              </Link>
              <Link to="/enquiry" className="btn-outline">
                Enquire Now
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
              {['Practical Sessions', 'Expert Guidance', 'Project-Based Learning'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-primary" /> {t}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-2xl hidden sm:block" />
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary/10 rounded-2xl hidden sm:block" />
            <div className="relative rounded-2xl overflow-hidden border border-line shadow-[0_20px_60px_rgba(23,23,23,0.08)]">
              <img src={heroImg} alt="Students learning together at S3 Academy" className="w-full h-[340px] sm:h-[420px] lg:h-[480px] object-cover" />
            </div>
            <div className="absolute -bottom-6 left-6 sm:left-10 bg-white rounded-xl border border-line shadow-lg px-5 py-4 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-primary-light flex items-center justify-center text-primary">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="font-heading font-bold text-ink text-lg leading-none">Learn by Doing</p>
                <p className="text-xs text-muted mt-1">Real skills for real careers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Department Categories */}
      <section className="py-20 bg-white">
        <div className="container-wrap">
          <div className="max-w-2xl">
            <p className="section-label mb-4">Our Training</p>
            <h2 className="section-heading">Choose Your <span>Path</span></h2>
            <p className="section-sub">Explore training tailored for Engineering and Arts &amp; Science students.</p>
          </div>
          <div className="mt-12 grid md:grid-cols-2 gap-6">
            <CategoryCard
              to="/engineering"
              image={engImg}
              tag="Engineering"
              title="Training for Engineering Courses"
              desc="CSE, EEE, ECE, Civil and Mechanical training with practical, industry-oriented courses."
            />
            <CategoryCard
              to="/arts-science"
              image={artsImg}
              tag="Arts & Science"
              title="Training for Arts & Science Courses"
              desc="Computer Applications, Commerce, Management, Science and Arts programs to build strong skills."
            />
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-20 bg-primary-light/40 border-y border-[#F5EAE0]">
        <div className="container-wrap">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <p className="section-label mb-4">Featured Courses</p>
              <h2 className="section-heading">Popular <span>Courses</span></h2>
              <p className="section-sub">Practical courses designed to help you learn, build and grow.</p>
            </div>
            <Link to="/engineering" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark self-start sm:self-auto">
              View all courses <ArrowRight size={16} />
            </Link>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(courses.length > 0 ? courses : []).slice(0, 6).map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
            {courses.length === 0 && (
              <div className="col-span-full text-center py-10 text-muted bg-white rounded-xl border border-line">
                Courses will appear here once added from the admin dashboard.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="py-20 bg-white">
        <div className="container-wrap">
          <div className="text-center max-w-2xl mx-auto">
            <p className="section-label mb-4 justify-center">Why Choose Us</p>
            <h2 className="section-heading">Why Choose <span>S3 Academy?</span></h2>
            <p className="section-sub mx-auto">A supportive learning environment focused on practical skills and real growth.</p>
          </div>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyFeatures.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="group rounded-xl border border-line bg-white p-7 hover:border-primary/30 hover:shadow-[0_12px_40px_rgba(244,123,32,0.06)] transition-all duration-200">
                  <div className="h-12 w-12 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-white transition-colors duration-200">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-ink mb-2">{f.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-primary-light/40 border-y border-[#F5EAE0]">
        <div className="container-wrap">
          <div className="text-center max-w-2xl mx-auto">
            <p className="section-label mb-4 justify-center">Student Testimonials</p>
            <h2 className="section-heading">What Our <span>Students Say</span></h2>
            <p className="section-sub mx-auto">Real learning experiences from students who trained with us.</p>
          </div>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {showTestimonials.slice(0, 3).map((t, i) => (
              <div key={i} className="bg-white rounded-xl border border-line p-7 relative">
                <Quote size={28} className="text-primary/20 absolute top-6 right-6" />
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating || 5 }).map((_, j) => (
                    <Star key={j} size={14} className="fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-sm text-muted leading-relaxed">"{t.message}"</p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary-light text-primary flex items-center justify-center font-heading font-bold text-sm">
                    {(t.name || 'S').charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-ink">{t.name}</p>
                    <p className="text-xs text-muted">{t.course || 'Student'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / Enquiry */}
      <section className="py-20 bg-white" id="enquire">
        <div className="container-wrap grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <p className="section-label mb-4">Get In Touch</p>
            <h2 className="section-heading">Have a Question? <span>Let's Talk.</span></h2>
            <p className="section-sub">Share your details and the course you're interested in. We'll help you choose the right training path.</p>
            <div className="mt-8 space-y-5">
              <InfoRow icon={MapPinIcon} label="Visit Us" value={settings?.address || 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.'} />
              {settings?.phone && <InfoRow icon={PhoneIcon} label="Call Us" value={settings.phone} href={`tel:${settings.phone.replace(/\s/g, '')}`} />}
              {settings?.email && <InfoRow icon={MailIcon} label="Email Us" value={settings.email} href={`mailto:${settings.email}`} />}
            </div>
            <div className="mt-10 rounded-xl bg-primary-light border border-[#F5E0CC] p-6">
              <p className="font-heading font-bold text-ink">Ready to start learning?</p>
              <p className="text-sm text-muted mt-1">Explore our training and find the course that fits your goals.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/engineering" className="text-sm font-semibold text-primary inline-flex items-center gap-1">Engineering <ArrowRight size={14} /></Link>
                <span className="text-line">|</span>
                <Link to="/arts-science" className="text-sm font-semibold text-primary inline-flex items-center gap-1">Arts &amp; Science <ArrowRight size={14} /></Link>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-[0_10px_40px_rgba(23,23,23,0.04)]">
            <p className="section-label mb-4">Student Enquiry</p>
            <h3 className="font-heading text-xl font-bold text-ink mb-2">Ready to enquire?</h3>
            <p className="text-sm text-muted mb-6">Open the enquiry form to select your course and share your details.</p>
            <Link to="/enquiry" className="btn-primary">Open Enquiry Form <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function CategoryCard({ to, image, tag, title, desc }) {
  return (
    <Link to={to} className="group relative rounded-2xl overflow-hidden border border-line min-h-[320px] flex items-end">
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/5" />
      <div className="relative p-7 sm:p-8 w-full">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink mb-4">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {tag}
        </span>
        <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">{title}</h3>
        <p className="mt-2 text-sm text-white/85 max-w-md leading-relaxed">{desc}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white">
          Explore <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white transition-transform group-hover:translate-x-1"><ArrowRight size={15} /></span>
        </span>
      </div>
    </Link>
  );
}

function InfoRow({ icon: Icon, label, value, href }) {
  const inner = (
    <div className="flex gap-4">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">{label}</p>
        <p className="text-sm text-ink leading-relaxed">{value}</p>
      </div>
    </div>
  );
  return href ? <a href={href} className="block hover:text-primary">{inner}</a> : inner;
}

function MapPinIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>; }
function PhoneIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12.81 19.79 19.79 0 0 1 1.08 4.16 2 2 0 0 1 3.06 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>; }
function MailIcon(props) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width={props.size||24} height={props.size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>; }
