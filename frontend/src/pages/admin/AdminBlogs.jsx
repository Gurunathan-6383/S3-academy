import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../../api';

const empty = { title: '', slug: '', excerpt: '', content: '', featured_image: '', author: 'S3 Academy', category: '', is_published: 0 };

export default function AdminBlogs() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = async () => { try { const r = await api.get('/blogs', { params: { all: 1 } }); setItems(Array.isArray(r.data) ? r.data : []); } catch { setItems([]); } };
  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm((p) => ({ ...p, featured_image: r.data.url || r.data.path || '' }));
  };
  const submit = async (e) => {
    e.preventDefault();
    try { if (editing) await api.put(`/blogs/${editing}`, form); else await api.post('/blogs', form); setForm(empty); setEditing(null); load(); }
    catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
  };
  const edit = (it) => { setEditing(it.id); setForm({ ...empty, ...it, is_published: it.is_published ? 1 : 0 }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (id) => { if (!confirm('Delete this blog?')) return; await api.delete(`/blogs/${id}`); load(); };

  return (
    <div>
      <div className="mb-6"><p className="section-label mb-2">Content</p><h1 className="font-heading text-3xl font-extrabold text-ink">Blog Management</h1><p className="text-muted mt-2">Create, publish, and manage blog posts.</p></div>
      <form onSubmit={submit} className="bg-white border border-line rounded-xl p-5 sm:p-6 mb-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><label className="input-label">Title *</label><input className="input-field" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></div>
          <div><label className="input-label">Slug (optional)</label><input className="input-field" value={form.slug} onChange={(e)=>setForm({...form,slug:e.target.value})} placeholder="auto-from-title" /></div>
          <div><label className="input-label">Category</label><input className="input-field" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} /></div>
          <div><label className="input-label">Author</label><input className="input-field" value={form.author} onChange={(e)=>setForm({...form,author:e.target.value})} /></div>
          <div><label className="input-label">Status</label><select className="input-field" value={form.is_published} onChange={(e)=>setForm({...form,is_published:Number(e.target.value)})}><option value={0}>Draft</option><option value={1}>Published</option></select></div>
        </div>
        <div><label className="input-label">Excerpt</label><textarea className="input-field min-h-[90px]" value={form.excerpt} onChange={(e)=>setForm({...form,excerpt:e.target.value})} /></div>
        <div><label className="input-label">Content</label><textarea className="input-field min-h-[220px]" value={form.content} onChange={(e)=>setForm({...form,content:e.target.value})} /></div>
        <div><label className="input-label">Featured Image</label><input className="input-field mb-2" value={form.featured_image} onChange={(e)=>setForm({...form,featured_image:e.target.value})} placeholder="Image URL or upload" /><input type="file" accept="image/*" onChange={(e)=>upload(e.target.files?.[0])} />{form.featured_image && <img src={getImageUrl(form.featured_image)} alt="" className="mt-2 h-32 rounded-lg object-cover border border-line" />}</div>
        <div className="flex gap-3"><button type="submit" className="btn-primary">{editing ? 'Update Blog' : 'Create Blog'}</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line font-heading font-bold text-ink">Blogs</div>
        <div className="divide-y divide-line">
          {items.length === 0 ? <div className="p-8 text-sm text-muted">No blogs yet.</div> : items.map((it) => (
            <div key={it.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
              {it.featured_image ? <img src={getImageUrl(it.featured_image)} alt="" className="h-20 w-32 object-cover rounded-lg border border-line" /> : <div className="h-20 w-32 rounded-lg bg-[#F6F6F6] border border-line" />}
              <div className="flex-1"><p className="font-semibold text-ink">{it.title}</p><p className="text-sm text-muted">{it.category || 'General'} • {it.is_published ? 'Published' : 'Draft'}</p></div>
              <div className="flex gap-2"><button onClick={()=>edit(it)} className="px-3 py-2 text-sm rounded-md border border-line hover:border-primary hover:text-primary">Edit</button><button onClick={()=>del(it.id)} className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
