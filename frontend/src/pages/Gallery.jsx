import { useEffect, useMemo, useState } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';

const LOCAL_GALLERY = [
  { id: 'local-1', title: 'S3 Academy Campus', category: 'Campus', media_url: '/images/gallery/gallery-01.png', type: 'image' },
  { id: 'local-2', title: 'Training Session', category: 'Training', media_url: '/images/gallery/gallery-02.png', type: 'image' },
  { id: 'local-3', title: 'Learning Environment', category: 'Campus', media_url: '/images/gallery/gallery-03.png', type: 'image' },
  { id: 'local-4', title: 'Practical Workshop', category: 'Workshop', media_url: '/images/gallery/gallery-04.png', type: 'image' },
  { id: 'local-5', title: 'Student Training', category: 'Training', media_url: '/images/gallery/gallery-05.png', type: 'image' },
  { id: 'local-6', title: 'Classroom Session', category: 'Classroom', media_url: '/images/gallery/gallery-06.png', type: 'image' },
  { id: 'local-7', title: 'Skill Development', category: 'Training', media_url: '/images/gallery/gallery-07.png', type: 'image' },
  { id: 'local-8', title: 'Institute Activity', category: 'Event', media_url: '/images/gallery/gallery-08.png', type: 'image' },
  { id: 'local-9', title: 'Hands-on Learning', category: 'Workshop', media_url: '/images/gallery/gallery-09.png', type: 'image' },
  { id: 'local-10', title: 'S3 Academy Moments', category: 'Campus', media_url: '/images/gallery/gallery-10.png', type: 'image' },
  { id: 'local-11', title: 'Professional Training', category: 'Training', media_url: '/images/gallery/gallery-11.png', type: 'image' },
];

export default function Gallery() {
  const [items, setItems] = useState(LOCAL_GALLERY);
  const [lightbox, setLightbox] = useState(-1);
  const [touchStart, setTouchStart] = useState(null);

  useEffect(() => {
    let alive = true;
    api.get('/gallery')
      .then((res) => {
        if (!alive) return;
        const dbItems = Array.isArray(res.data) ? res.data : [];
        const localUrls = new Set(LOCAL_GALLERY.map((i) => i.media_url));
        const extras = dbItems.filter((i) => i && i.media_url && !localUrls.has(i.media_url));
        setItems([...LOCAL_GALLERY, ...extras]);
      })
      .catch(() => {
        if (alive) setItems(LOCAL_GALLERY);
      });
    return () => { alive = false; };
  }, []);

  const imageItems = useMemo(() => items.filter((it) => String(it.type || 'image') !== 'video'), [items]);

  const openLightbox = (item) => {
    const idx = imageItems.findIndex((i) => (i.id ?? i.media_url) === (item.id ?? item.media_url));
    setLightbox(idx >= 0 ? idx : 0);
  };
  const closeLightbox = () => setLightbox(-1);
  const prev = () => setLightbox((i) => (i <= 0 ? imageItems.length - 1 : i - 1));
  const next = () => setLightbox((i) => (i >= imageItems.length - 1 ? 0 : i + 1));

  useEffect(() => {
    if (lightbox < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, imageItems.length]);

  useEffect(() => {
    if (lightbox >= imageItems.length) setLightbox(-1);
  }, [lightbox, imageItems.length]);

  const onTouchStart = (e) => setTouchStart(e.touches[0]?.clientX ?? null);
  const onTouchEnd = (e) => {
    if (touchStart == null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStart;
    const delta = endX - touchStart;
    if (Math.abs(delta) > 40) {
      if (delta > 0) prev();
      else next();
    }
    setTouchStart(null);
  };

  const active = lightbox >= 0 ? imageItems[lightbox] : null;

  return (
    <div>
      <PageBanner
        eyebrow="Gallery"
        title={<>Moments from <span className="text-primary">S3 Academy</span></>}
        description="Explore our training sessions, classrooms, workshops, and events."
        breadcrumbs={[{ label: 'Gallery' }]}
      />

      <section className="py-14 sm:py-16 bg-white overflow-hidden">
        <div className="container-wrap">
          <Reveal>
            <div className="max-w-3xl mb-10 sm:mb-12">
              <p className="text-sm font-semibold tracking-[0.16em] uppercase text-primary mb-3">Our Gallery</p>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-ink tracking-tight">
                A glimpse of <span className="text-primary">learning at S3</span>
              </h2>
              <p className="mt-4 text-muted leading-7 max-w-2xl">
                Real moments from our training environment, sessions, and student activities.
              </p>
            </div>
          </Reveal>

          <div className="columns-1 sm:columns-2 xl:columns-3 gap-4 sm:gap-5 [column-fill:_balance]">
            {items.map((item, index) => {
              const isVideo = String(item.type || 'image') === 'video';
              const directionY = index % 3 === 0 ? 34 : index % 3 === 1 ? 24 : 28;
              return (
                <Reveal
                  key={item.id || item.media_url || index}
                  delay={Math.min(index * 80, 560)}
                  y={directionY}
                  className="mb-4 sm:mb-5 break-inside-avoid"
                >
                  <div className="group relative overflow-hidden rounded-[22px] border border-[#EDEAE6] bg-[#F6F6F6] shadow-[0_10px_30px_rgba(17,17,17,0.05)] hover:shadow-[0_22px_55px_rgba(17,17,17,0.12)] transition-shadow duration-500">
                    {isVideo ? (
                      <video
                        src={getImageUrl(item.media_url)}
                        controls
                        className="w-full h-auto block bg-black"
                        preload="metadata"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => openLightbox(item)}
                        className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        aria-label={`Open ${item.title || 'gallery image'}`}
                      >
                        <div className="relative overflow-hidden bg-[#ECECEC]">
                          <img
                            src={getImageUrl(item.media_url)}
                            alt={item.title || 'S3 Academy gallery image'}
                            className="block w-full h-auto object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                            loading="lazy"
                            decoding="async"
                            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                          <div className="absolute inset-0 ring-1 ring-inset ring-black/[0.04] rounded-[22px] pointer-events-none" />
                          <div className="absolute bottom-4 right-4 h-11 w-11 rounded-full bg-white/95 text-ink flex items-center justify-center shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                            <ZoomIn size={18} className="text-primary" />
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {active && (
        <div
          className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={(e) => { if (e.target === e.currentTarget) closeLightbox(); }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
            aria-label="Close preview"
          >
            <X size={22} />
          </button>

          {imageItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); prev(); }}
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
                aria-label="Previous image"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); next(); }}
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors z-10"
                aria-label="Next image"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <div className="w-full max-w-6xl max-h-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <div className="relative w-full flex items-center justify-center min-h-[40vh]">
              <img
                src={getImageUrl(active.media_url)}
                alt={active.title || 'S3 Academy gallery image'}
                className="max-w-full max-h-[78vh] w-auto h-auto object-contain rounded-xl shadow-2xl"
                draggable="false"
              />
            </div>
            <div className="mt-4 flex items-center justify-between gap-4 w-full max-w-3xl text-white/90">
              <p className="font-heading font-semibold text-white truncate">{active.title || 'S3 Academy Gallery'}</p>
              <p className="text-sm text-white/65 shrink-0">{lightbox + 1} / {imageItems.length}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
