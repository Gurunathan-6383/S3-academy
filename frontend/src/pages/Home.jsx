import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wrench, Users, Target, Lightbulb, GraduationCap, CheckCircle2, Star, Quote } from 'lucide-react';
import api from '../api';
import Reveal from '../components/Reveal';

// Poster fallback shown before the video loads. Main hero media is the local MP4 video below.
// Video asset: Pexels 4974711 (olia danilevich) - "Two men typing on laptops" (royalty-free, Pexels License).
const heroPoster = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1600&auto=format&fit=crop';
const heroVideo = '/videos/hero-students.mp4';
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
  const [testimonials, setTestimonials] = useState([]);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    api.get('/testimonials').then((r) => setTestimonials(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const reduced = media.matches;
      setReduceMotion(reduced);
      if (reduced && videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('autoplay');
      }
    };
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const v = videoRef.current;
    if (!v) return;
    // Ensure autoplay starts when the video source is ready.
    const tryPlay = async () => {
      try {
        const p = v.play();
        if (p && typeof p.then === 'function') await p;
      } catch {
        // Autoplay can be blocked in some contexts; poster remains visible.
      }
    };
    if (v.readyState >= 2) tryPlay();
    else v.addEventListener('loadeddata', tryPlay, { once: true });
    return () => v.removeEventListener('loadeddata', tryPlay);
  }, [reduceMotion]);

  const showTestimonials = testimonials.length > 0 ? testimonials : fallbackTestimonials;

  return (
    <div>
      {/* Hero */}
      <section className="site-hero bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary-light/40 hidden lg:block" style={{ clipPath: 'polygon(12% 0, 100% 0, 100% 100%, 0% 100%)' }} />
        <div className="hero-float hero-float-a" aria-hidden="true" />
        <div className="hero-float hero-float-b" aria-hidden="true" />
        <div className="hero-float hero-float-c hidden sm:block" aria-hidden="true" />
        <div className="container-wrap relative py-16 sm:py-20 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-xl">
            <h1 className="hero-fade-up delay-1 font-heading text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.1] text-ink">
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
            <p className="hero-fade-up delay-2 mt-6 text-lg text-muted leading-relaxed max-w-lg">
              {settings?.hero_subtitle || 'Practical training and skill development programs for Engineering and Arts & Science students.'}
            </p>
            <div className="hero-fade-up delay-3 mt-8 flex flex-wrap gap-4">
              <Link to="/engineering" className="btn-primary">
                Explore Courses <ArrowRight size={16} />
              </Link>
              <Link to="/enquiry" className="btn-outline">
                Enquire Now
              </Link>
            </div>
            <div className="hero-fade-up delay-4 mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
              {['Practical Sessions', 'Expert Guidance', 'Project-Based Learning'].map((t) => (
                <span key={t} className="inline-flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-primary" /> {t}
                </span>
              ))}
            </div>
          </div>
          <div className="relative hero-fade-up delay-2">
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-primary/10 rounded-2xl hidden sm:block" />
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary/10 rounded-2xl hidden sm:block" />
            <div className="relative rounded-2xl overflow-hidden border border-line shadow-[0_20px_60px_rgba(23,23,23,0.08)] bg-[#EDE7E1]">
              {(reduceMotion || videoFailed) ? (
                <img
                  src={heroPoster}
                  alt="Software training classroom at S3 Academy"
                  className="w-full h-[340px] sm:h-[420px] lg:h-[480px] object-cover"
                  loading="eager"
                  fetchPriority="high"
                />
              ) : (
                <video
                  ref={videoRef}
                  className={`hero-video w-full h-[340px] sm:h-[420px] lg:h-[480px] object-cover ${videoReady ? 'is-loaded' : ''}`}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster={heroPoster}
                  aria-label="Software training classroom at S3 Academy"
                  onLoadedData={() => setVideoReady(true)}
                  onCanPlay={() => setVideoReady(true)}
                  onPlaying={() => setVideoReady(true)}
                  onError={() => { setVideoReady(false); setVideoFailed(true); }}
                >
                  <source src={heroVideo} type="video/mp4" />
                </video>
              )}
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

      {/* Why Choose */}
      <section className="py-20 bg-white">
        <div className="container-wrap">
          <Reveal className="text-center max-w-2xl mx-auto">
            <h2 className="section-heading">Why Choose <span>S3 Academy?</span></h2>
            <p className="section-sub mx-auto">A supportive learning environment focused on practical skills and real growth.</p>
          </Reveal>
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyFeatures.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delay={i * 100}>
                  <div className="group rounded-xl border border-line bg-white p-7 h-full hover:border-primary/30 hover:shadow-[0_12px_40px_rgba(244,123,32,0.06)] hover:-translate-y-1 transition-all duration-300">
                    <div className="h-12 w-12 rounded-xl bg-primary-light text-primary flex items-center justify-center mb-5 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon size={22} />
                    </div>
                    <h3 className="font-heading font-bold text-lg text-ink mb-2">{f.title}</h3>
                    <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-primary-light/40 border-y border-[#F5EAE0]">
        <div className="container-wrap">
          <Reveal className="text-center max-w-2xl mx-auto">
            <p className="section-label mb-4 justify-center">Student Testimonials</p>
            <h2 className="section-heading">What Our <span>Students Say</span></h2>
            <p className="section-sub mx-auto">Real learning experiences from students who trained with us.</p>
          </Reveal>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {showTestimonials.slice(0, 3).map((t, i) => (
              <Reveal key={i} delay={i * 120}>
                <div className="bg-white rounded-xl border border-line p-7 relative h-full hover:-translate-y-1 hover:shadow-[0_12px_36px_rgba(23,23,23,0.05)] transition-all duration-300">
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Contact / Enquiry */}
      <section className="py-20 bg-white" id="enquire">
        <div className="container-wrap grid lg:grid-cols-2 gap-12 items-start">
          <Reveal>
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
                <Link to="/engineering" className="text-sm font-semibold text-primary inline-flex items-center gap-1 group/link">Engineering <ArrowRight size={14} className="transition-transform duration-200 group-hover/link:translate-x-1" /></Link>
                <span className="text-line">|</span>
                <Link to="/arts-science" className="text-sm font-semibold text-primary inline-flex items-center gap-1 group/link">Arts &amp; Science <ArrowRight size={14} className="transition-transform duration-200 group-hover/link:translate-x-1" /></Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="space-y-6">
            <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-[0_10px_40px_rgba(23,23,23,0.04)]">
              <p className="section-label mb-4">Student Enquiry</p>
              <h3 className="font-heading text-xl font-bold text-ink mb-2">Ready to enquire?</h3>
              <p className="text-sm text-muted mb-6">Open the enquiry form to select your course and share your details.</p>
              <Link to="/enquiry" className="btn-primary">Open Enquiry Form <ArrowRight size={16} /></Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line bg-[#F7F3EF] shadow-[0_10px_40px_rgba(23,23,23,0.04)]">
              <img
                src="https://images.pexels.com/photos/18870255/pexels-photo-18870255/free-photo-of-teacher-teaching-mathematics-in-a-classroom.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&fit=crop"
                alt="Indian male trainer teaching in a classroom using a whiteboard"
                className="w-full aspect-[16/9] object-cover object-center"
                loading="lazy"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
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
