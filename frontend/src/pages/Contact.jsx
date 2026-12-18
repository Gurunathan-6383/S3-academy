import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Clock, MessageCircle, ArrowRight } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';

export default function Contact({ settings }) {
  const phone = settings?.phone || '';
  const email = settings?.email || '';
  const whatsapp = settings?.whatsapp || phone;
  const address = settings?.address || 'No.109, Vakkil New Street, Opposite Simmakkal Bus Stop, 2nd Floor (North Marret Street), Madurai – 625001.';
  const hours = settings?.working_hours || 'Monday - Saturday: 9:00 AM - 7:00 PM';
  const waLink = whatsapp ? `https://wa.me/${whatsapp.replace(/\s/g, '')}` : '';
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;

  return (
    <div>
      <PageBanner
        title="Get in"
        highlight="Touch"
        description="Have a question about our courses or training programs? We're here to help."
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="py-16 bg-white">
        <div className="container-wrap grid lg:grid-cols-5 gap-10 items-start">
          <Reveal className="lg:col-span-2 space-y-6">
            <div>
              <p className="section-label mb-4">Contact Information</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-ink">Let's start your <span className="text-primary">learning journey.</span></h2>
              <p className="mt-3 text-muted leading-relaxed">Reach out to us for course details, training programs, or any questions.</p>
            </div>

            <div className="space-y-4 pt-2">
              <InfoCard icon={MapPin} title="Visit Us" value={address} />
              {phone && <InfoCard icon={Phone} title="Call Us" value={phone} href={`tel:${phone.replace(/\s/g, '')}`} />}
              {whatsapp && <InfoCard icon={MessageCircle} title="WhatsApp" value={whatsapp} href={waLink} external />}
              {email && <InfoCard icon={Mail} title="Email Us" value={email} href={`mailto:${email}`} />}
              <InfoCard icon={Clock} title="Working Hours" value={hours} />
            </div>
          </Reveal>

          <Reveal className="lg:col-span-3 space-y-6" delay={120}>
            <div className="bg-white rounded-2xl border border-line p-6 sm:p-8 shadow-[0_10px_40px_rgba(23,23,23,0.04)]">
              <p className="section-label mb-4">Student Enquiry</p>
              <h3 className="font-heading text-2xl font-bold text-ink">Tell us what you'd like to learn</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Open the dedicated enquiry form to choose your category, department and interested course, or enquire directly from any course page.
              </p>
              <Link to="/enquiry" className="btn-primary mt-6">Open Enquiry Form <ArrowRight size={16} /></Link>
              <p className="mt-4 text-xs text-muted">This is an enquiry only, not an enrollment confirmation.</p>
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

      <section className="pb-16 bg-white">
        <div className="container-wrap">
          <Reveal>
            <div className="rounded-2xl overflow-hidden border border-line h-[360px] sm:h-[420px] bg-[#F7F3EF]">
              <iframe
                title="S3 Academy Location"
                src={mapSrc}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ icon: Icon, title, value, href, external }) {
  const content = (
    <div className="flex gap-4 p-5 rounded-xl border border-line bg-white hover:border-primary/20 transition-colors">
      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">{title}</p>
        <p className="text-sm text-ink leading-relaxed">{value}</p>
      </div>
    </div>
  );
  if (href) {
    return <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined} className="block">{content}</a>;
  }
  return content;
}
