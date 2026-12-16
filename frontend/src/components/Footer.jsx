import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle, ArrowUpRight } from 'lucide-react';

export default function Footer({ settings }) {
  const phone = settings?.phone || '';
  const email = settings?.email || '';
  const whatsapp = settings?.whatsapp || phone;
  const address = settings?.address || 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.';
  const waLink = whatsapp ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}` : '#';

  return (
    <footer className="border-t-2 border-primary bg-[#FFF9F2]">
      <div className="container-wrap py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-lg font-extrabold text-white">S3</div>
              <div className="leading-none">
                <div className="font-heading text-[22px] font-extrabold tracking-tight text-ink">S3 <span className="text-primary">ACADEMY</span></div>
                <div className="mt-1.5 text-[10px] font-semibold tracking-[0.22em] text-muted">LEARN. BUILD. GROW.</div>
              </div>
            </div>

            <p className="mt-7 max-w-lg text-[15px] leading-7 text-muted">
              Practical training and skill development programs for Engineering and Arts &amp; Science students. Build real skills through hands-on learning and expert guidance.
            </p>

            {whatsapp && (
              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="mt-7 inline-flex items-center justify-center gap-2.5 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 focus:outline-none focus:ring-2 focus:ring-primary/40"
              >
                <MessageCircle size={17} />
                Chat on WhatsApp
              </a>
            )}
          </div>

          <div className="lg:pl-6">
            <h2 className="font-heading text-xl font-extrabold uppercase tracking-wide text-ink">Contact Information</h2>
            <div className="mt-7 space-y-6">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <MapPin size={16} />
                </span>
                <p className="pt-1 text-[15px] leading-7 text-muted">{address}</p>
              </div>

              {phone && (
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Phone size={16} />
                  </span>
                  <a href={`tel:${phone.replace(/\s/g, '')}`} className="pt-1 text-[15px] text-muted transition-colors hover:text-primary">
                    {phone}
                  </a>
                </div>
              )}

              {email && (
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <Mail size={16} />
                  </span>
                  <a href={`mailto:${email}`} className="break-all pt-1 text-[15px] text-muted transition-colors hover:text-primary">
                    {email}
                  </a>
                </div>
              )}

              {whatsapp && (
                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <MessageCircle size={16} />
                  </span>
                  <a href={waLink} target="_blank" rel="noreferrer" className="pt-1 text-[15px] text-muted transition-colors hover:text-primary">
                    WhatsApp
                  </a>
                </div>
              )}

              <Link to="/enquiry" className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-dark">
                Send an Enquiry <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E4D3C5]">
        <div className="container-wrap py-5">
          <p className="text-center text-[13px] text-muted sm:text-left">© 2026 S3 Academy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
