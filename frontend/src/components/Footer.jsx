import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle, ArrowUpRight } from 'lucide-react';

const quickLinks = [
  { to: '/', label: 'Home' },
  { to: '/engineering', label: 'Training for Engineering Courses' },
  { to: '/arts-science', label: 'Training for Arts & Science Courses' },
  { to: '/contact', label: 'Contact Us' },
];

const engineering = ['CSE / IT', 'EEE', 'ECE', 'Civil', 'Mechanical'];
const arts = ['Computer Applications', 'Commerce', 'Management', 'Science', 'Arts'];

export default function Footer({ settings }) {
  const phone = settings?.phone || '';
  const email = settings?.email || '';
  const whatsapp = settings?.whatsapp || phone;
  const address = settings?.address || 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.';
  const waLink = whatsapp ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}` : '#';

  return (
    <footer className="bg-[#FFF9F4] border-t border-[#F2E6DA]">
      <div className="container-wrap py-14 grid gap-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3 mb-5">
            <div className="flex items-center justify-center h-11 w-11 rounded-lg bg-primary text-white font-heading font-extrabold text-lg">S3</div>
            <div className="leading-none">
              <div className="font-heading font-extrabold text-[22px] tracking-tight text-ink">S3 <span className="text-primary">ACADEMY</span></div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-muted mt-1">Learn. Build. Grow.</div>
            </div>
          </div>
          <p className="text-sm text-muted leading-relaxed max-w-xs">
            Practical training and skill development programs for Engineering and Arts &amp; Science students. Build real skills for a confident future.
          </p>
          {whatsapp && (
            <a href={waLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 mt-5 text-sm font-medium text-primary hover:text-primary-dark">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white"><MessageCircle size={16} /></span>
              Chat on WhatsApp
            </a>
          )}
        </div>

        <div>
          <h4 className="font-heading font-bold text-ink mb-4">Quick Links</h4>
          <ul className="space-y-2.5">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-sm text-muted hover:text-primary transition-colors inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-primary/60" />{l.label}
                </Link>
              </li>
            ))}
          </ul>
          <h4 className="font-heading font-bold text-ink mt-7 mb-4">Engineering</h4>
          <ul className="space-y-2.5">
            {engineering.map((d) => (
              <li key={d}>
                <Link to="/engineering" className="text-sm text-muted hover:text-primary transition-colors inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-primary/60" />{d}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-heading font-bold text-ink mb-4">Arts &amp; Science</h4>
          <ul className="space-y-2.5">
            {arts.map((d) => (
              <li key={d}>
                <Link to="/arts-science" className="text-sm text-muted hover:text-primary transition-colors inline-flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full bg-primary/60" />{d}
                </Link>
              </li>
            ))}
          </ul>

        </div>

        <div>
          <h4 className="font-heading font-bold text-ink mb-4">Contact Info</h4>
          <ul className="space-y-4">
            <li className="flex gap-3 text-sm text-muted">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><MapPin size={15} /></span>
              <span className="leading-relaxed">{address}</span>
            </li>
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex gap-3 text-sm text-muted hover:text-primary transition-colors">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><Phone size={15} /></span>
                  <span>{phone}</span>
                </a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`} className="flex gap-3 text-sm text-muted hover:text-primary transition-colors">
                  <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary"><Mail size={15} /></span>
                  <span className="break-all">{email}</span>
                </a>
              </li>
            )}
          </ul>
          <Link to="/enquiry" className="inline-flex items-center gap-2 mt-6 text-sm font-semibold text-primary hover:text-primary-dark">
            Send an Enquiry <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="border-t border-[#ECDACB]">
        <div className="container-wrap py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-muted">
          <p>© {new Date().getFullYear()} S3 Academy. All rights reserved.</p>
          <p className="flex items-center gap-1">Made with <span className="text-primary">●</span> for student growth</p>
        </div>
      </div>
    </footer>
  );
}
