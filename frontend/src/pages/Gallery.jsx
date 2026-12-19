import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';

const FILTERS = ['All', 'Training', 'Classroom', 'Workshop', 'Event', 'Webinar'];

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api.get('/gallery')
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((it) => filter === 'All' || String(it.category || '').toLowerCase() === filter.toLowerCase());
  const cats = ['All', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];
  const displayFilters = cats.length > 1 ? cats : FILTERS;

  return (
    <div>
      <PageBanner
        eyebrow="Gallery"
        title={<>Moments from <span className="text-primary">S3 Academy</span></>}
        description="Explore our training sessions, classrooms, workshops, and events."
        breadcrumbs={[{ label: 'Gallery' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          <div className="flex flex-wrap gap-2 mb-8">
            {displayFilters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${filter === f ? 'bg-primary text-white border-primary' : 'bg-white text-muted border-line hover:border-primary hover:text-primary'}`}>
                {f}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#FCFCFC] p-10 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink">Gallery updates coming soon</h2>
              <p className="mt-3 text-muted">Photos and videos will appear here once added by the admin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((item) => (
                <Reveal key={item.id}>
                  <div className="card overflow-hidden">
                    {item.type === 'video' ? (
                      <video src={getImageUrl(item.media_url)} controls className="w-full h-64 object-cover bg-black" />
                    ) : (
                      <img src={getImageUrl(item.media_url)} alt={item.title || 'Gallery image'} className="w-full h-64 object-cover bg-[#F6F6F6]" loading="lazy" />
                    )}
                    {(item.title || item.category) && (
                      <div className="p-4">
                        {item.title && <h3 className="font-heading font-semibold text-ink">{item.title}</h3>}
                        {item.category && <p className="text-xs text-muted mt-1">{item.category}</p>}
                      </div>
                    )}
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
