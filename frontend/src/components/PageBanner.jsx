import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageBanner({ eyebrow, title, highlight, description, breadcrumbs = [] }) {
  return (
    <section className="bg-primary-light border-b border-[#F2E6DA] overflow-hidden">
      <div className="container-wrap py-14 sm:py-16 lg:py-20">
        <div className="hero-fade-up delay-1 flex items-center gap-2 text-sm text-muted mb-5 flex-wrap">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          {breadcrumbs.map((b, i) => (
            <span key={i} className="inline-flex items-center gap-2">
              <ChevronRight size={14} className="text-primary" />
              {b.to ? <Link to={b.to} className="hover:text-primary transition-colors">{b.label}</Link> : <span className="text-ink font-medium">{b.label}</span>}
            </span>
          ))}
        </div>
        {eyebrow && <p className="hero-fade-up delay-1 section-label mb-4">{eyebrow}</p>}
        <h1 className="hero-fade-up delay-2 font-heading text-4xl sm:text-5xl font-extrabold text-ink leading-tight max-w-3xl">
          {title} {highlight && <span className="text-primary">{highlight}</span>}
        </h1>
        {description && <p className="hero-fade-up delay-3 mt-5 text-lg text-muted max-w-2xl leading-relaxed">{description}</p>}
      </div>
    </section>
  );
}
