import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Laptop, ClipboardCheck, Building2, CheckCircle2 } from 'lucide-react';
import api from '../api';
import Reveal from '../components/Reveal';

const DEFAULTS = {
  placement_headline: 'We Train You. We Hire You.',
  placement_intro: 'Get trained by our industry professionals at S3 Academy, gain real-time practical experience and explore direct employment opportunities within S3 Technologies.',
  placement_support: '100% Professional Training\nReal-Time Practical Projects\nDirect Placement Opportunity',
  placement_process: 'Professional Training|Learn industry-relevant technologies directly from our experienced professionals.\nReal-Time Projects|Work on practical projects and gain experience with real development workflows.\nPerformance Evaluation|Evaluate your technical knowledge, practical skills and project performance.\nDirect Hiring at S3 Technologies|Eligible candidates who successfully meet our requirements can get the opportunity to join S3 Technologies.',
  placement_note: 'Training is provided by S3 Technologies through S3 Academy. Hiring opportunities are within our own company and are subject to performance and available vacancies.',
};

function toLines(text) {
  return String(text || '').split(/\r?\n/).map((s) => s.replace(/^[-*]\s*/, '').trim()).filter(Boolean);
}
function parseSteps(text) {
  return toLines(text).map((line, i) => {
    const parts = line.split(/\s*\|\s*/);
    if (parts.length >= 2) return { title: parts[0].trim(), text: parts.slice(1).join(' ').trim() };
    return { title: `Step ${i + 1}`, text: line };
  });
}

export default function Placements({ settings }) {
  const [content, setContent] = useState(DEFAULTS);

  useEffect(() => {
    api.get('/settings').then((res) => {
      if (res.data && typeof res.data === 'object') setContent((p) => ({ ...p, ...res.data }));
    }).catch(() => {});
  }, []);

  const highlights = toLines(content.placement_support || DEFAULTS.placement_support);
  const steps = parseSteps(content.placement_process || DEFAULTS.placement_process);
  const stepIcons = [GraduationCap, Laptop, ClipboardCheck, Building2];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#141414] text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80"
            alt="Professional training and team workplace"
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/92 to-[#111111]/55" />
        </div>
        <div className="container-wrap relative py-16 sm:py-20 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#FFBF8A]">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                100% Training &amp; Placement Support
              </p>
              <h1 className="mt-6 font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] tracking-tight">
                <span className="block">We Train You.</span>
                <span className="block text-primary">We Hire You.</span>
              </h1>
              <p className="mt-6 text-base sm:text-lg text-white/80 leading-8 max-w-xl">
                {content.placement_intro || DEFAULTS.placement_intro}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/enquiry" className="btn-primary !px-7 !py-3.5">Enquire Now <ArrowRight size={16} /></Link>
                <Link to="/courses" className="inline-flex items-center gap-2 rounded-md border border-white/25 px-7 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors">View Courses</Link>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80"
                  alt="Training and workplace collaboration"
                  className="w-full aspect-[16/10] object-cover"
                  loading="eager"
                />
              </div>
              <div className="absolute -bottom-4 -left-2 sm:-left-4 hidden sm:flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.12)] text-ink">
                <div className="h-10 w-10 rounded-full bg-primary-light text-primary flex items-center justify-center">
                  <Building2 size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold leading-none">S3 Technologies</p>
                  <p className="text-xs text-muted mt-1">Direct Placement Opportunity</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-12 sm:py-14 bg-white border-b border-line">
        <div className="container-wrap">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {highlights.map((item, i) => {
              const Icon = [GraduationCap, Laptop, Building2][i] || CheckCircle2;
              return (
                <Reveal key={item} delay={i * 90}>
                  <div className="h-full rounded-2xl border border-line bg-[#FCFCFC] p-6 text-center hover:border-primary/25 hover:shadow-[0_14px_40px_rgba(245,130,32,0.08)] transition-all">
                    <div className="mx-auto h-14 w-14 rounded-2xl bg-primary-light text-primary flex items-center justify-center ring-1 ring-primary/10">
                      <Icon size={26} />
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-bold text-ink">{item}</h3>
                    <div className="mt-4 mx-auto h-1 w-10 rounded-full bg-primary/70" />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-16 sm:py-20 bg-[#FCFCFC]">
        <div className="container-wrap">
          <Reveal>
            <div className="max-w-3xl">
              <p className="section-label">Training &amp; Hiring Process</p>
              <h2 className="section-heading mt-4">A clear path from <span>training to hiring</span></h2>
              <p className="section-sub">S3 Academy trains you with real industry skills, and S3 Technologies offers suitable trained candidates the opportunity to work within our own company.</p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {steps.map((step, i) => {
              const Icon = stepIcons[i] || CheckCircle2;
              return (
                <Reveal key={step.title} delay={i * 80}>
                  <div className="card p-6 h-full bg-white">
                    <div className="flex items-center justify-between gap-4">
                      <div className="h-12 w-12 rounded-xl bg-primary-light text-primary flex items-center justify-center">
                        <Icon size={22} />
                      </div>
                      <span className="text-xs font-bold tracking-[0.18em] text-primary/70">STEP {i + 1}</span>
                    </div>
                    <h3 className="mt-5 font-heading text-xl font-bold text-ink leading-snug">{step.title}</h3>
                    <p className="mt-3 text-sm text-muted leading-relaxed">{step.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal>
            <div className="mt-10 rounded-2xl border border-[#F2DFC9] bg-[#FFF9F2] p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <CheckCircle2 size={20} className="text-primary mt-0.5 shrink-0" />
                <p className="text-sm sm:text-base text-ink leading-relaxed">
                  {content.placement_note || DEFAULTS.placement_note}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Image + CTA */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container-wrap grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <Reveal>
            <div className="rounded-2xl overflow-hidden border border-line shadow-[0_14px_40px_rgba(0,0,0,0.06)]">
              <img
                src="https://media.istockphoto.com/id/1448124439/vector/web-development-programming-and-code-testing-ui-concept-with-laptop-displaying-futuristic.jpg?s=612x612&w=0&k=20&c=CXBA4DexowbvWEsyIBbiwc37h15N7fyeSpXUXGQpCpU="
                alt="Professional workplace environment"
                className="w-full h-[320px] sm:h-[420px] object-cover"
                loading="lazy"
              />
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div>
              <p className="section-label">S3 Technologies</p>
              <h2 className="section-heading mt-4">Train with us. <span>Grow with us.</span></h2>
              <p className="section-sub">S3 Academy is powered by S3 Technologies. We train students with practical, industry-relevant skills and provide eligible candidates the opportunity to work in our own company based on performance and project readiness.</p>
              <div className="mt-8 space-y-4">
                {['Training by industry professionals', 'Real-time practical project experience', 'Direct placement opportunity at S3 Technologies'].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-primary mt-0.5 shrink-0" />
                    <p className="text-sm text-ink leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8">
                <Link to="/enquiry" className="btn-primary">Enquire Now <ArrowRight size={16} /></Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
