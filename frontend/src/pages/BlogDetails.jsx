import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { getImageUrl } from '../api';
import PageBanner from '../components/PageBanner';
import { Calendar, User, ArrowLeft } from 'lucide-react';

function fmtDate(d) {
  if (!d) return '';
  try { return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; }
}

export default function BlogDetails() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/blogs/${encodeURIComponent(slug)}`)
      .then((res) => setBlog(res.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center"><div className="h-10 w-10 rounded-full border-2 border-primary/30 border-t-primary animate-spin" /></div>;
  if (notFound || !blog) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-heading text-2xl font-bold text-ink">Blog not found</h1>
        <Link to="/blogs" className="btn-primary">Back to Blogs</Link>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        eyebrow={blog.category || 'Blog'}
        title={blog.title}
        description={blog.excerpt || ''}
        breadcrumbs={[{ label: 'Blogs', to: '/blogs' }, { label: blog.title }]}
      />
      <section className="py-14 sm:py-16 bg-white">
        <div className="container-wrap max-w-4xl">
          {blog.featured_image && (
            <img src={getImageUrl(blog.featured_image)} alt={blog.title} className="w-full rounded-2xl border border-line object-cover max-h-[460px] bg-[#F6F6F6]" />
          )}
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted">
            {blog.author && <span className="inline-flex items-center gap-2"><User size={15} className="text-primary" />{blog.author}</span>}
            {(blog.published_at || blog.created_at) && <span className="inline-flex items-center gap-2"><Calendar size={15} className="text-primary" />{fmtDate(blog.published_at || blog.created_at)}</span>}
          </div>
          <div className="mt-8 prose prose-neutral max-w-none">
            {String(blog.content || '').split(/\n\n+/).map((para, i) => (
              <p key={i} className="text-[15px] sm:text-base text-muted leading-8 mb-5 whitespace-pre-line">{para}</p>
            ))}
          </div>
          <div className="mt-10 pt-6 border-t border-line">
            <Link to="/blogs" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-primary"><ArrowLeft size={16} /> Back to Blogs</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
