import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, Mail, MessageCircle, ChevronRight } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/webinars', label: 'Webinar' },
  { to: '/placements', label: 'Placements' },
  { to: '/placed-students', label: 'Placed Students' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/testimonials', label: 'Testimonials' },
  { to: '/blogs', label: 'Blogs' },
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

  const phone = settings?.phone || '+91 94865 45660';
  const email = settings?.email || 'hr@s3technologies.in';
  const whatsapp = settings?.whatsapp || phone;
  const waLink = `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <header className={`sticky top-0 z-50 bg-white/96 backdrop-blur supports-[backdrop-filter]:bg-white/92 ${scrolled ? 'shadow-[0_6px_24px_rgba(0,0,0,0.06)]' : 'shadow-[0_1px_0_#EAEAEA]'}`}>
      <div className="bg-[#1A1A1A] text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 min-h-[40px] py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[12px]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 text-white/90 hover:text-[#FFB36B] transition-colors min-w-0">
              <Phone size={13} className="text-primary" />
              <span className="whitespace-nowrap">{phone}</span>
            </a>
            <a href={`mailto:${email}`} className="hidden sm:inline-flex items-center gap-2 text-white/90 hover:text-[#FFB36B] transition-colors min-w-0">
              <Mail size={13} className="text-primary" />
              <span className="truncate">{email}</span>
            </a>
          </div>
          <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-white/90 hover:text-[#FFB36B] transition-colors">
            <MessageCircle size={13} className="text-primary" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      <div className="bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 min-h-[120px] sm:min-h-[136px] py-2 flex items-center justify-between gap-4 xl:gap-6">
          <Link to="/" className="flex items-center shrink-0 mr-4 xl:mr-8" aria-label="S3 Academy home">
            <img src="/images/s3-academy-logo-hd.png" alt="S3 Academy - IT Training & Placement" className="block h-[88px] sm:h-[108px] lg:h-[118px] w-auto max-w-[340px] sm:max-w-[440px] lg:max-w-[500px] object-contain" />
          </Link>

          <nav className="hidden xl:flex items-center gap-4 2xl:gap-7 flex-nowrap" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative whitespace-nowrap text-[13px] 2xl:text-[14px] font-semibold transition-colors py-2 ${isActive ? 'text-primary' : 'text-[#2D2D2D] hover:text-primary'}`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span className={`absolute left-0 -bottom-1 h-[2px] rounded-full bg-primary transition-all duration-200 ${isActive ? 'w-full' : 'w-0'}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden xl:flex items-center shrink-0 pl-2 2xl:pl-4 pr-1">
            <Link to="/enquiry" className="btn-primary !px-5 !py-2.5 whitespace-nowrap">
              Enquire Now <ChevronRight size={16} />
            </Link>
          </div>

          <button
            className="xl:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-line text-ink hover:border-primary hover:text-primary transition-colors"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open && (
          <div className="xl:hidden border-t border-line bg-white">
            <nav className="container-wrap py-4 flex flex-col" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `py-3 text-[15px] font-medium border-b border-line/70 last:border-b-0 ${isActive ? 'text-primary' : 'text-ink'}`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link to="/enquiry" className="btn-primary mt-4 w-full">
                Enquire Now <ChevronRight size={16} />
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
