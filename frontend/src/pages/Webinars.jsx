import { useEffect, useState } from 'react';
import { Calendar, Clock, User, X, ArrowRight } from 'lucide-react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';

function fmtDate(d) {
  if (!d) return 'Date to be announced';
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d; }
}

export default function Webinars() {
  const [webinars, setWebinars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ student_name: '', mobile: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const load = () => {
    setLoading(true);
    // Load all active webinars (admin-created active webinars must appear)
    api.get('/webinars')
      .then((res) => setWebinars(Array.isArray(res.data) ? res.data : []))
      .catch(() => setWebinars([]))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const openApply = (w) => {
    setSelected(w);
    setForm({ student_name: '', mobile: '', email: '' });
    setStatus({ type: '', message: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      await api.post('/webinar-applications', {
        webinar_id: selected.id,
        webinar_topic: selected.title,
        speaker_name: selected.speaker_name,
        webinar_date: selected.webinar_date,
        webinar_time: selected.start_time,
        duration: selected.duration,
        ...form,
      });
      setStatus({ type: 'success', message: 'Application submitted successfully. Our team will contact you with further details.' });
      setForm({ student_name: '', mobile: '', email: '' });
    } catch (err) {
      setStatus({ type: 'error', message: err?.response?.data?.message || 'Failed to submit application. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        eyebrow="Webinars"
        title={<>Learn from <span className="text-primary">live sessions</span></>}
        description="Join our webinars to gain practical insights, career guidance, and industry-relevant knowledge."
        breadcrumbs={[{ label: 'Webinars' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : webinars.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#FCFCFC] p-10 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink">Webinars coming soon</h2>
              <p className="mt-3 text-muted">Please check back soon for new webinar sessions.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {webinars.map((w) => (
                <Reveal key={w.id}>
                  <div className="card overflow-hidden h-full flex flex-col">
                    {w.image_url ? (
                      <img src={getImageUrl(w.image_url)} alt={w.title} className="h-52 w-full object-cover bg-[#F6F6F6]" loading="lazy" />
                    ) : (
                      <div className="h-52 w-full bg-gradient-to-br from-primary-light to-[#FFF1E6] flex items-center justify-center text-primary font-heading font-bold text-lg px-6 text-center">{w.title}</div>
                    )}
                    <div className="p-6 flex flex-col flex-1">
                      <span className="inline-flex w-fit items-center rounded-full bg-primary-light px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">Online Webinar</span>
                      <h3 className="mt-2 font-heading text-xl font-bold text-ink leading-snug">{w.title}</h3>
                      {w.short_description && <p className="mt-3 text-sm text-muted leading-relaxed">{w.short_description}</p>}
                      <div className="mt-4 space-y-2 text-sm text-muted">
                        {w.speaker_name && <div className="flex items-center gap-2"><User size={15} className="text-primary" /><span>{w.speaker_name}{w.speaker_title ? `, ${w.speaker_title}` : ''}</span></div>}
                        <div className="flex items-center gap-2"><Calendar size={15} className="text-primary" /><span>{fmtDate(w.webinar_date)}</span></div>
                        {w.start_time && <div className="flex items-center gap-2"><Clock size={15} className="text-primary" /><span>{w.start_time}{w.duration ? ` • ${w.duration}` : ''}</span></div>}
                      </div>
                      <div className="mt-6">
                        <button
                          onClick={() => openApply(w)}
                          disabled={String(w.registration_status) === 'closed'}
                          className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {String(w.registration_status) === 'closed' ? 'Registration Closed' : 'Register Now'}
                          {String(w.registration_status) !== 'closed' && <ArrowRight size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Apply modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/45" onClick={() => !submitting && setSelected(null)} />
          <div className="relative w-full max-w-lg rounded-2xl bg-white border border-line shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            <button onClick={() => !submitting && setSelected(null)} className="absolute top-4 right-4 h-9 w-9 rounded-full border border-line flex items-center justify-center text-muted hover:text-ink" aria-label="Close">
              <X size={18} />
            </button>
            <p className="text-sm font-semibold text-primary uppercase tracking-wide">Webinar Registration</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-ink pr-8">Apply for a Webinar Session</h2>

            <div className="mt-5 rounded-xl bg-[#FFF9F2] border border-[#F2DFC9] p-4 space-y-2 text-sm">
              <div><span className="text-muted">Topic:</span> <span className="font-semibold text-ink">{selected.title}</span></div>
              {selected.speaker_name && <div><span className="text-muted">Speaker:</span> <span className="font-semibold text-ink">{selected.speaker_name}</span></div>}
              <div><span className="text-muted">Date & Time:</span> <span className="font-semibold text-ink">{fmtDate(selected.webinar_date)}{selected.start_time ? `, ${selected.start_time}` : ''}</span></div>
              {selected.duration && <div><span className="text-muted">Duration:</span> <span className="font-semibold text-ink">{selected.duration}</span></div>}
            </div>

            {status.message && (
              <div className={`mt-4 rounded-lg px-4 py-3 text-sm ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {status.message}
              </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
              <div>
                <label className="input-label">Student Name *</label>
                <input className="input-field" value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} required placeholder="Enter your name" />
              </div>
              <div>
                <label className="input-label">Mobile Number *</label>
                <input className="input-field" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required placeholder="10-digit mobile number" />
              </div>
              <div>
                <label className="input-label">Email ID *</label>
                <input type="email" className="input-field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com" />
              </div>
              <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
