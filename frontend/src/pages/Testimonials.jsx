import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import { Quote } from 'lucide-react';

export default function Testimonials() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/testimonials')
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Testimonials"
        title={<>Trusted by <span className="text-primary">learners</span></>}
        description="Hear from students who experienced practical learning and career-focused guidance at S3 Academy."
        breadcrumbs={[{ label: 'Testimonials' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#FCFCFC] p-10 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink">Testimonials will be added soon</h2>
              <p className="mt-3 text-muted">Student feedback will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((t) => (
                <Reveal key={t.id}>
                  <div className="card p-6 h-full">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-1 text-primary">
                        {Array.from({ length: Math.max(1, Math.min(5, Number(t.rating) || 5)) }).map((_, i) => <span key={i}>★</span>)}
                      </div>
                      <Quote size={18} className="text-primary/40" />
                    </div>
                    <p className="mt-4 text-sm text-muted leading-relaxed">“{t.message}”</p>
                    <div className="mt-6 flex items-center gap-3">
                      {t.photo_url || t.image ? (
                        <img src={getImageUrl(t.photo_url || t.image)} alt={t.name} className="h-11 w-11 rounded-full object-cover border border-line" />
                      ) : (
                        <div className="h-11 w-11 rounded-full bg-primary-light text-primary font-heading font-bold flex items-center justify-center">
                          {String(t.name || 'S').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-heading font-bold text-ink text-sm">{t.name}</p>
                        {t.course && <p className="text-xs text-muted mt-0.5">{t.course}</p>}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
