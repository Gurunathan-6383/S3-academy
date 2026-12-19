import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../../api';

const empty = { title: '', type: 'image', media_url: '', thumbnail_url: '', category: '', display_order: 0, is_active: 1 };

export default function AdminGallery() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = async () => { try { const r = await api.get('/gallery', { params: { all: 1 } }); setItems(Array.isArray(r.data) ? r.data : []); } catch { setItems([]); } };
  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm((p) => ({ ...p, media_url: r.data.url || r.data.path || '' }));
  };
  const submit = async (e) => {
    e.preventDefault();
    try { if (editing) await api.put(`/gallery/${editing}`, form); else await api.post('/gallery', form); setForm(empty); setEditing(null); load(); }
    catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
  };
  const edit = (it) => { setEditing(it.id); setForm({ ...empty, ...it }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (id) => { if (!confirm('Delete this item?')) return; await api.delete(`/gallery/${id}`); load(); };

  return (
    <div>
      <div className="mb-6"><p className="section-label mb-2">Media</p><h1 className="font-heading text-3xl font-extrabold text-ink">Gallery Management</h1><p className="text-muted mt-2">Upload and manage training photos, workshops, events, and videos.</p></div>
      <form onSubmit={submit} className="bg-white border border-line rounded-xl p-5 sm:p-6 mb-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="input-label">Title</label><input className="input-field" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} /></div>
          <div><label className="input-label">Category</label><input className="input-field" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})} placeholder="Training / Workshop / Event / Webinar" /></div>
          <div><label className="input-label">Type</label><select className="input-field" value={form.type} onChange={(e)=>setForm({...form,type:e.target.value})}><option value="image">Image</option><option value="video">Video</option></select></div>
          <div><label className="input-label">Display Order</label><input type="number" className="input-field" value={form.display_order} onChange={(e)=>setForm({...form,display_order:Number(e.target.value)})} /></div>
          <div><label className="input-label">Status</label><select className="input-field" value={form.is_active} onChange={(e)=>setForm({...form,is_active:Number(e.target.value)})}><option value={1}>Active</option><option value={0}>Hidden</option></select></div>
        </div>
        <div><label className="input-label">Media URL (image/video) or upload image</label><input className="input-field mb-2" value={form.media_url} onChange={(e)=>setForm({...form,media_url:e.target.value})} placeholder="https://... or /uploads/..." /><input type="file" accept="image/*" onChange={(e)=>upload(e.target.files?.[0])} />{form.media_url && form.type === 'image' && <img src={getImageUrl(form.media_url)} alt="" className="mt-2 h-32 rounded-lg object-cover border border-line" />}</div>
        <div className="flex gap-3"><button type="submit" className="btn-primary">{editing ? 'Update Item' : 'Add Item'}</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line font-heading font-bold text-ink">Gallery Items</div>
        <div className="divide-y divide-line">
          {items.length === 0 ? <div className="p-8 text-sm text-muted">No gallery items yet.</div> : items.map((it) => (
            <div key={it.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
              {it.type === 'image' && it.media_url ? <img src={getImageUrl(it.media_url)} alt="" className="h-20 w-32 object-cover rounded-lg border border-line" /> : <div className="h-20 w-32 rounded-lg bg-[#F6F6F6] border border-line flex items-center justify-center text-xs text-muted">{it.type}</div>}
              <div className="flex-1"><p className="font-semibold text-ink">{it.title || '(Untitled)'}</p><p className="text-sm text-muted">{it.category || 'Uncategorized'} • {it.type} • {it.is_active ? 'Active' : 'Hidden'}</p></div>
              <div className="flex gap-2"><button onClick={()=>edit(it)} className="px-3 py-2 text-sm rounded-md border border-line hover:border-primary hover:text-primary">Edit</button><button onClick={()=>del(it.id)} className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
