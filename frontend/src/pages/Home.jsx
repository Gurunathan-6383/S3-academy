import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, BookOpen, Users, Award, Briefcase, Phone, Mail, MapPin, Clock, CheckCircle2, GraduationCap, Laptop, UserCheck } from 'lucide-react';
import api, { getImageUrl } from '../api';
import Reveal from '../components/Reveal';

const FALLBACK_BANNERS = [
  {
    id: 'local-1',
    title: 'Build Your IT Career with S3 Academy',
    subtitle: 'Industry-focused training and placement support for students and professionals.',
    image_url: '/images/banners/s3-hero-banner.svg',
    cta_text: 'Enroll Now',
    cta_link: '/enquiry',
  },
];

export default function Home({ settings }) {
  const [banners, setBanners] = useState(FALLBACK_BANNERS);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    api.get('/banners').then((res) => {
      const data = Array.isArray(res.data) ? res.data.filter((b) => b && b.image_url) : [];
      if (data.length) { setBanners(data); setIdx(0); }
    }).catch(() => {});
    api.get('/testimonials').then((res) => {
      const data = Array.isArray(res.data) ? res.data.filter((t) => t.is_active === 1 || t.is_active === undefined).slice(0, 3) : [];
      setTestimonials(data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (paused || banners.length <= 1) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length, paused]);

  const go = (dir) => setIdx((i) => (i + dir + banners.length) % banners.length);
  const banner = banners[idx] || FALLBACK_BANNERS[0];
  const bannerImg = (src) => {
    if (!src) return '';
    if (src.startsWith('/images/')) return src;
    return getImageUrl(src);
  };

  const phone = settings?.phone || '+91 94865 45660';
  const email = settings?.email || 'hr@s3technologies.in';
  const address = settings?.address || 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai - 625001.';

  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section
        className="relative bg-white"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="Homepage hero"
      >
        {/* subtle background accents (no text) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/5 blur-2xl" />
          <div className="absolute top-20 right-[38%] h-40 w-40 rounded-full bg-primary/5 blur-2xl" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-line" />
        </div>

        <div className="container-wrap relative">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-8 lg:gap-10 xl:gap-12 items-center min-h-[calc(100svh-136px)] lg:min-h-[580px] py-6 sm:py-8 lg:py-10">
            {/* Left content */}
            <div className="relative z-10 max-w-[620px]">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-light px-4 py-2 text-[12px] sm:text-sm font-semibold tracking-wide uppercase text-primary">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                IT Training &amp; Placement Institute
              </p>

              <h1 className="mt-6 font-heading text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.06] tracking-tight text-ink">
                <span className="block">{(banner.title || 'Build Your IT Career with S3 Academy').split(' ').slice(0, 3).join(' ')}</span>
                <span className="block text-primary">{(banner.title || 'Build Your IT Career with S3 Academy').split(' ').slice(3).join(' ') || 'with S3 Academy'}</span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-muted leading-8 max-w-xl">
                {banner.subtitle || 'Practical training, expert guidance, and career support to help you grow with confidence.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to={banner.cta_link || '/enquiry'} className="btn-primary !px-7 !py-3.5 min-w-[160px]">
                  {banner.cta_text || 'Enroll Now'} <ArrowRight size={16} />
                </Link>
                <Link to="/courses" className="btn-outline !px-7 !py-3.5 min-w-[160px]">
                  Explore Courses
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
                {['Practical Training', 'Expert Mentors', 'Placement Support'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-primary" />
                    {item}
                  </span>
                ))}
              </div>

              {/* Slider controls */}
              {banners.length > 1 && (
                <div className="mt-10 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <button aria-label="Previous banner" onClick={() => go(-1)} className="h-11 w-11 rounded-full border border-line bg-white text-ink hover:border-primary hover:text-primary hover:shadow-sm transition-all flex items-center justify-center">
                      <ChevronLeft size={20} />
                    </button>
                    <button aria-label="Next banner" onClick={() => go(1)} className="h-11 w-11 rounded-full border border-line bg-white text-ink hover:border-primary hover:text-primary hover:shadow-sm transition-all flex items-center justify-center">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    {banners.map((_, i) => (
                      <button
                        key={i}
                        aria-label={`Go to slide ${i + 1}`}
                        onClick={() => setIdx(i)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${i === idx ? 'w-8 bg-primary' : 'w-2.5 bg-[#D8D8D8] hover:bg-primary/50'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold tracking-[0.18em] text-muted">
                    {String(idx + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
                  </span>
                </div>
              )}
            </div>

            {/* Right visual */}
            <div className="relative z-10 lg:pl-2">
              <div className="relative mx-auto w-full max-w-[700px] lg:max-w-none">
                <div className="absolute -inset-3 sm:-inset-4 rounded-[30px] bg-gradient-to-br from-primary/10 via-transparent to-[#111111]/5 blur-sm" />
                <div className="relative rounded-[24px] border border-[#ECECEC] bg-[#F8F8F8] shadow-[0_20px_60px_rgba(17,17,17,0.10)] overflow-hidden">
                  <div className="relative w-full">
                    {banners.map((b, i) => (
                      <img
                        key={b.id || i}
                        src={bannerImg(b.image_url)}
                        alt={b.title || 'S3 Academy training banner'}
                        className={`${i === idx ? 'relative block w-full h-auto' : 'absolute inset-0 block h-full w-full'} object-contain object-center transition-opacity duration-700 ${i === idx ? 'opacity-100' : 'opacity-0'}`}
                        draggable="false"
                        loading={i === 0 ? 'eager' : 'lazy'}
                      />
                    ))}
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-2 sm:-left-4 hidden sm:flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.08)]">
                  <div className="h-10 w-10 rounded-full bg-primary-light text-primary flex items-center justify-center">
                    <Award size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink leading-none">Career-Focused</p>
                    <p className="text-xs text-muted mt-1">Training & placement support</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </section>

      {/* Training & Placement Highlight */}
      <section className="relative overflow-hidden bg-white border-b border-line/70">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 right-[-60px] h-56 w-56 rounded-full bg-primary/5 blur-2xl" />
          <div className="absolute bottom-[-40px] left-[-40px] h-48 w-48 rounded-full bg-[#111111]/[0.03] blur-2xl" />
        </div>
        <div className="container-wrap relative py-14 sm:py-16 lg:py-20">
          <Reveal>
            <div className="max-w-4xl mx-auto text-center">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-light px-4 py-2 text-[12px] sm:text-sm font-semibold tracking-[0.12em] uppercase text-primary">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                100% Training &amp; Placement Support
              </p>
              <h2 className="mt-6 font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight text-ink">
                We Train You. <span className="text-primary">We Hire You.</span>
              </h2>
              <p className="mt-6 text-base sm:text-lg text-muted leading-8 max-w-2xl mx-auto">
                Get trained by our industry professionals and explore career opportunities within S3 Technologies.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 max-w-5xl mx-auto">
            {[
              { icon: GraduationCap, title: 'Professional Training' },
              { icon: Laptop, title: 'Real-Time Practical Projects' },
              { icon: UserCheck, title: 'Direct Placement Opportunity' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={i * 100}>
                  <div className="group h-full rounded-2xl border border-line bg-[#FCFCFC] px-6 py-7 text-center hover:border-primary/25 hover:bg-white hover:shadow-[0_14px_40px_rgba(245,130,32,0.08)] transition-all duration-300">
                    <div className="mx-auto h-14 w-14 rounded-2xl bg-primary-light text-primary flex items-center justify-center ring-1 ring-primary/10 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Icon size={26} />
                    </div>
                    <p className="mt-5 font-heading text-lg sm:text-xl font-bold text-ink leading-snug">
                      {item.title}
                    </p>
                    <div className="mt-4 mx-auto h-1 w-10 rounded-full bg-primary/70" />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-12 sm:py-14 bg-white">
        <div className="container-wrap grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: BookOpen, title: 'Practical Training', text: 'Hands-on sessions with real-world examples.' },
            { icon: Users, title: 'Expert Guidance', text: 'Learn from supportive, experienced trainers.' },
            { icon: Briefcase, title: 'Placement Support', text: 'Career guidance and interview preparation.' },
            { icon: Award, title: 'Career-Focused', text: 'Skills that matter for jobs and growth.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title}>
                <div className="flex items-start gap-4 p-5 rounded-xl border border-line bg-white hover:border-primary/20 transition-colors">
                  <div className="h-11 w-11 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-ink text-base">{item.title}</h3>
                    <p className="text-sm text-muted mt-1 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Placement CTA */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container-wrap grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <Reveal>
            <div>
              <p className="section-label">Placements</p>
              <h2 className="section-heading mt-4">Your Career, <span>Our Commitment</span></h2>
              <p className="section-sub">We support students with practical training, career guidance, interview preparation, and placement assistance to help them move confidently toward job opportunities.</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/placements" className="btn-primary">Explore Placement Support <ArrowRight size={16} /></Link>
                <Link to="/placed-students" className="btn-outline">Placed Students</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-2xl border border-line bg-[#FFF9F2] p-8">
              <h3 className="font-heading text-xl font-bold text-ink">What we support</h3>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {['Training + placement assistance', 'Career guidance & mentoring', 'Resume preparation', 'Technical & HR interview preparation', 'Job opportunity updates'].map((t) => (
                  <li key={t} className="flex items-start gap-3"><span className="mt-1.5 h-2 w-2 rounded-full bg-primary shrink-0" />{t}</li>
                ))}
              </ul>
              <p className="mt-6 text-xs text-muted">*Placement assistance is provided; job outcomes depend on individual performance and opportunities.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#FCFCFC] border-y border-line">
          <div className="container-wrap">
            <Reveal>
              <p className="section-label">Testimonials</p>
              <h2 className="section-heading mt-4">What our students <span>say</span></h2>
            </Reveal>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <Reveal key={t.id}>
                  <div className="card p-6 h-full">
                    <div className="flex items-center gap-1 text-primary mb-4">
                      {Array.from({ length: Math.max(1, Math.min(5, Number(t.rating) || 5)) }).map((_, i) => <span key={i}>*</span>)}
                    </div>
                    <p className="text-sm text-muted leading-relaxed">"{t.message}"</p>
                    <div className="mt-5">
                      <p className="font-heading font-bold text-ink">{t.name}</p>
                      {t.course && <p className="text-xs text-muted mt-1">{t.course}</p>}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-8">
              <Link to="/testimonials" className="text-sm font-semibold text-primary inline-flex items-center gap-2 hover:text-primary-dark">View all testimonials <ArrowRight size={15} /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Enquiry / Contact */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container-wrap grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <Reveal>
            <div>
              <p className="section-label">Contact Us</p>
              <h2 className="section-heading mt-4">Let's plan your <span>next step</span></h2>
              <p className="section-sub">Have a question about courses, webinars, or placements? Reach out and our team will guide you.</p>
              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><Phone size={18} /></span>
                  <div><p className="text-sm font-semibold text-ink">Phone</p><a href={`tel:${String(phone).replace(/\s/g,'')}`} className="text-sm text-muted hover:text-primary">{phone}</a></div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><Mail size={18} /></span>
                  <div><p className="text-sm font-semibold text-ink">Email</p><a href={`mailto:${email}`} className="text-sm text-muted hover:text-primary break-all">{email}</a></div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><MapPin size={18} /></span>
                  <div><p className="text-sm font-semibold text-ink">Address</p><p className="text-sm text-muted leading-relaxed">{address}</p></div>
                </div>
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><Clock size={18} /></span>
                  <div><p className="text-sm font-semibold text-ink">Support</p><p className="text-sm text-muted">Course guidance, webinar registration & placement assistance.</p></div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="rounded-2xl border border-line bg-[#FFF9F2] p-7 sm:p-8">
              <p className="text-sm font-semibold text-primary uppercase tracking-wide">Ready to enquire?</p>
              <h3 className="mt-3 font-heading text-2xl font-extrabold text-ink">Get course details and guidance</h3>
              <p className="mt-3 text-sm text-muted leading-relaxed">Share your interest and our team will help you choose the right training path.</p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link to="/enquiry" className="btn-primary">Enquire Now <ArrowRight size={16} /></Link>
                <Link to="/contact" className="btn-outline">Contact Page</Link>
              </div>
              <div className="mt-8 overflow-hidden rounded-xl border border-[#EADBCB] bg-white">
                <img
                  src="https://images.pexels.com/photos/18870255/pexels-photo-18870255/free-photo-of-teacher-teaching-mathematics-in-a-classroom.jpeg?auto=compress&cs=tinysrgb&w=1200"
                  alt="Trainer teaching mathematics on a whiteboard in a classroom"
                  className="w-full h-[240px] sm:h-[280px] object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
