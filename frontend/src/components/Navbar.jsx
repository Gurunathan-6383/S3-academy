import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MessageCircle, ChevronRight } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/engineering', label: 'Training for Engineering Courses' },
  { to: '/arts-science', label: 'Training for Arts & Science Courses' },
  { to: '/contact', label: 'Contact Us' },
];

export default function Navbar({ settings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => { setOpen(false); }, [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const phone = settings?.phone || '+91 00000 00000';
  const email = settings?.email || 'info@s3academy.com';
  const whatsapp = settings?.whatsapp || phone;
  const waLink = `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <header className={`w-full z-50 ${scrolled ? 'sticky top-0' : 'relative'}`}>
      {/* Top contact bar */}
      <div className="bg-white border-b border-line">
        <div className="container-wrap flex items-center justify-between py-2.5 text-[13px]">
          <div className="flex items-center gap-5 sm:gap-7 flex-wrap">
            <a href={`mailto:${email}`} className="flex items-center gap-2 text-muted hover:text-primary transition-colors">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-light text-primary">
                <Mail size={14} />
              </span>
              <span className="hidden sm:inline">{email}</span>
              <span className="sm:hidden">Email Us</span>
            </a>
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-muted hover:text-primary transition-colors">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-light text-primary">
                <Phone size={14} />
              </span>
              <span>{phone}</span>
            </a>
          </div>
          <a href={waLink} target="_blank" rel="noreferrer" className="hidden md:inline-flex items-center gap-2 text-muted hover:text-primary transition-colors">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary-light text-primary">
              <MessageCircle size={14} />
            </span>
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Main nav */}
      <div className={`bg-white border-b border-line ${scrolled ? 'shadow-[0_4px_20px_rgba(0,0,0,0.04)]' : ''}`}>
        <div className="container-wrap flex items-center justify-between h-[78px]">
          <Link to="/" className="flex items-center gap-3 group" aria-label="S3 Academy home">
            <div className="flex items-center justify-center h-11 w-11 rounded-lg bg-primary text-white font-heading font-extrabold text-lg tracking-tight">
              S3
            </div>
            <div className="leading-none">
              <div className="font-heading font-extrabold text-[22px] tracking-tight text-ink">
                S3 <span className="text-primary">ACADEMY</span>
              </div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-muted mt-1">Learn. Build. Grow.</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-[15px] font-medium transition-colors ${isActive ? 'text-primary' : 'text-ink hover:text-primary'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    <span className={`absolute left-0 -bottom-[29px] h-[3px] rounded-full bg-primary transition-all duration-200 ${isActive ? 'w-full' : 'w-0'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <Link to="/enquiry" className="btn-primary">
              Enquire Now <ChevronRight size={16} />
            </Link>
          </div>

          <button
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-line text-ink hover:text-primary hover:border-primary/40"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="lg:hidden border-t border-line bg-white">
            <nav className="container-wrap py-4 flex flex-col">
              {navLinks.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  className={({ isActive }) =>
                    `py-3 text-[15px] font-medium border-b border-line/70 last:border-b-0 ${isActive ? 'text-primary' : 'text-ink'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <Link to="/enquiry" className="btn-primary mt-4 w-full">
                Enquire Now <ChevronRight size={16} />
              </Link>
              <a href={waLink} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm text-muted justify-center py-2">
                <MessageCircle size={16} className="text-primary" /> Chat on WhatsApp
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
