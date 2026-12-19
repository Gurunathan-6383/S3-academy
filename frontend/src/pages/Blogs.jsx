import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import { Calendar, User, ArrowRight } from 'lucide-react';

function fmtDate(d) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; }
}

export default function Blogs() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/blogs')
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Blogs"
        title={<>Insights & <span className="text-primary">updates</span></>}
        description="Read helpful articles, academy updates, and career-focused learning tips."
        breadcrumbs={[{ label: 'Blogs' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#FCFCFC] p-10 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink">Blog posts will be published soon</h2>
              <p className="mt-3 text-muted">Check back for updates and learning resources.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((b) => (
                <Reveal key={b.id}>
                  <article className="card overflow-hidden h-full flex flex-col">
                    {b.featured_image ? (
                      <img src={getImageUrl(b.featured_image)} alt={b.title} className="h-52 w-full object-cover bg-[#F6F6F6]" loading="lazy" />
                    ) : (
                      <div className="h-52 w-full bg-gradient-to-br from-primary-light to-[#FFF1E6]" />
                    )}
                    <div className="p-6 flex flex-col flex-1">
                      {b.category && <p className="text-xs font-semibold uppercase tracking-wide text-primary">{b.category}</p>}
                      <h2 className="mt-2 font-heading text-xl font-bold text-ink leading-snug">{b.title}</h2>
                      <p className="mt-3 text-sm text-muted leading-relaxed flex-1">{b.excerpt || String(b.content || '').slice(0, 140)}</p>
                      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted">
                        {b.author && <span className="inline-flex items-center gap-1.5"><User size={13} className="text-primary" />{b.author}</span>}
                        {(b.published_at || b.created_at) && <span className="inline-flex items-center gap-1.5"><Calendar size={13} className="text-primary" />{fmtDate(b.published_at || b.created_at)}</span>}
                      </div>
                      <Link to={`/blogs/${b.slug || b.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-dark">
                        Read More <ArrowRight size={15} />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
