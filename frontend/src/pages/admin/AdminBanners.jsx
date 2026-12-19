import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../../api';

const empty = { title: '', subtitle: '', image_url: '', cta_text: 'Enroll Now', cta_link: '/enquiry', display_order: 0, is_active: 1 };

export default function AdminBanners() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const load = async () => {
    setLoading(true);
    try { const r = await api.get('/banners', { params: { all: 1 } }); setItems(Array.isArray(r.data) ? r.data : []); }
    catch { setItems([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    try {
      const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((p) => ({ ...p, image_url: r.data.url || r.data.path || '' }));
    } catch (err) { alert(err?.response?.data?.message || 'Upload failed'); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      if (editing) await api.put(`/banners/${editing}`, form);
      else await api.post('/banners', form);
      setForm(empty); setEditing(null); setMsg('Saved successfully.'); load();
    } catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const edit = (it) => { setEditing(it.id); setForm({ title: it.title || '', subtitle: it.subtitle || '', image_url: it.image_url || '', cta_text: it.cta_text || 'Enroll Now', cta_link: it.cta_link || '/enquiry', display_order: it.display_order || 0, is_active: it.is_active ? 1 : 0 }); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const del = async (id) => { if (!confirm('Delete this banner?')) return; await api.delete(`/banners/${id}`); load(); };

  return (
    <div>
      <div className="mb-6"><p className="section-label mb-2">Website</p><h1 className="font-heading text-3xl font-extrabold text-ink">Banner Management</h1><p className="text-muted mt-2">Manage homepage hero banners. Use the prepared banner images or upload new ones.</p></div>
      {msg && <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{msg}</div>}
      <form onSubmit={submit} className="bg-white border border-line rounded-xl p-5 sm:p-6 mb-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="input-label">Title</label><input className="input-field" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} /></div>
          <div><label className="input-label">Subtitle</label><input className="input-field" value={form.subtitle} onChange={(e)=>setForm({...form,subtitle:e.target.value})} /></div>
          <div><label className="input-label">CTA Text</label><input className="input-field" value={form.cta_text} onChange={(e)=>setForm({...form,cta_text:e.target.value})} /></div>
          <div><label className="input-label">CTA Link</label><input className="input-field" value={form.cta_link} onChange={(e)=>setForm({...form,cta_link:e.target.value})} placeholder="/enquiry" /></div>
          <div><label className="input-label">Display Order</label><input type="number" className="input-field" value={form.display_order} onChange={(e)=>setForm({...form,display_order:Number(e.target.value)})} /></div>
          <div><label className="input-label">Status</label><select className="input-field" value={form.is_active} onChange={(e)=>setForm({...form,is_active:Number(e.target.value)})}><option value={1}>Active</option><option value={0}>Inactive</option></select></div>
        </div>
        <div>
          <label className="input-label">Banner Image (upload or paste URL/path)</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input className="input-field" value={form.image_url} onChange={(e)=>setForm({...form,image_url:e.target.value})} placeholder="/images/banners/ij.png or https://..." />
            <input type="file" accept="image/*" onChange={onUpload} className="text-sm" />
          </div>
          {form.image_url && <img src={getImageUrl(form.image_url)} alt="Preview" className="mt-3 h-36 rounded-lg border border-line object-cover bg-[#F6F6F6]" />}
          <p className="text-xs text-muted mt-2">Tip: prepared images are available at <code>/images/banners/ij.png</code> and <code>/images/banners/ji.webp</code>.</p>
        </div>
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editing ? 'Update Banner' : 'Add Banner'}</button>
          {editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null); setForm(empty);}}>Cancel</button>}
        </div>
      </form>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line font-heading font-bold text-ink">Banners</div>
        {loading ? <div className="p-8 text-sm text-muted">Loading...</div> : items.length === 0 ? <div className="p-8 text-sm text-muted">No banners found.</div> : (
          <div className="divide-y divide-line">
            {items.map((it) => (
              <div key={it.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
                {it.image_url ? <img src={getImageUrl(it.image_url)} alt={it.title || 'Banner'} className="h-24 w-full sm:w-40 rounded-lg object-cover border border-line bg-[#F6F6F6]" /> : <div className="h-24 w-full sm:w-40 rounded-lg bg-[#F6F6F6] border border-line" />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-ink">{it.title || '(Untitled banner)'}</p><span className={`text-[11px] px-2 py-0.5 rounded-full border ${it.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>{it.is_active ? 'Active' : 'Inactive'}</span></div>
                  <p className="text-sm text-muted mt-1 line-clamp-2">{it.subtitle}</p>
                  <p className="text-xs text-muted mt-2">Order: {it.display_order || 0} • CTA: {it.cta_text || '-'} → {it.cta_link || '-'}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>edit(it)} className="px-3 py-2 text-sm rounded-md border border-line hover:border-primary hover:text-primary">Edit</button>
                  <button onClick={()=>del(it.id)} className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
