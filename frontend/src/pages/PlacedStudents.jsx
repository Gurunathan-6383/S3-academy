import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import Reveal from '../components/Reveal';
import { GraduationCap } from 'lucide-react';

export default function PlacedStudents() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/placed-students')
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageBanner
        eyebrow="Placed Students"
        title={<>Student <span className="text-primary">success stories</span></>}
        description="Meet learners who built skills with S3 Academy and moved forward in their careers."
        breadcrumbs={[{ label: 'Placed Students' }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap">
          {loading ? (
            <div className="flex justify-center py-16"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-line bg-[#FCFCFC] p-10 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink">Placement profiles will be updated soon</h2>
              <p className="mt-3 text-muted">Our team is adding student success stories.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((s) => (
                <Reveal key={s.id}>
                  <div className="card overflow-hidden h-full">
                    {s.photo_url ? (
                      <img src={getImageUrl(s.photo_url)} alt={s.name} className="h-56 w-full object-cover bg-[#F6F6F6]" loading="lazy" />
                    ) : (
                      <div className="h-56 w-full bg-gradient-to-br from-primary-light to-[#FFF1E6] flex items-center justify-center text-primary"><GraduationCap size={42} /></div>
                    )}
                    <div className="p-5">
                      <h3 className="font-heading text-lg font-bold text-ink">{s.name}</h3>
                      {s.job_role && <p className="text-sm text-primary font-semibold mt-1">{s.job_role}</p>}
                      <div className="mt-3 space-y-1 text-sm text-muted">
                        {s.company_name && <p><span className="text-ink/70">Company:</span> {s.company_name}</p>}
                        {s.course_completed && <p><span className="text-ink/70">Course:</span> {s.course_completed}</p>}
                        {s.placement_year && <p><span className="text-ink/70">Year:</span> {s.placement_year}</p>}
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
