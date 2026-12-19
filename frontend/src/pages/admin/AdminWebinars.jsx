import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../../api';

const empty = { title: '', short_description: '', description: '', image_url: '', speaker_name: '', speaker_title: '', speaker_image_url: '', webinar_date: '', start_time: '', duration: '', registration_status: 'open', is_active: 1 };

export default function AdminWebinars() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => { try { const r = await api.get('/webinars', { params: { all: 1, scope: 'all' } }); setItems(Array.isArray(r.data) ? r.data : []); } catch { setItems([]); } };
  useEffect(() => { load(); }, []);

  const upload = async (file, field) => {
    if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm((p) => ({ ...p, [field]: r.data.url || r.data.path || '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/webinars/${editing}`, form);
      else await api.post('/webinars', form);
      setMsg('Saved successfully.'); setForm(empty); setEditing(null); load();
    } catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
  };
  const edit = (it) => { setEditing(it.id); setForm({ ...empty, ...it, webinar_date: it.webinar_date ? String(it.webinar_date).slice(0,10) : '' }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (id) => { if (!confirm('Delete this webinar?')) return; await api.delete(`/webinars/${id}`); load(); };

  return (
    <div>
      <div className="mb-6"><p className="section-label mb-2">Webinars</p><h1 className="font-heading text-3xl font-extrabold text-ink">Webinar Management</h1><p className="text-muted mt-2">Create, edit, and manage webinars and registration status.</p></div>
      {msg && <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{msg}</div>}
      <form onSubmit={submit} className="bg-white border border-line rounded-xl p-5 sm:p-6 mb-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><label className="input-label">Webinar Topic / Title *</label><input className="input-field" value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required /></div>
          <div className="sm:col-span-2"><label className="input-label">Short Description</label><textarea className="input-field min-h-[90px]" value={form.short_description} onChange={(e)=>setForm({...form,short_description:e.target.value})} /></div>
          <div><label className="input-label">Speaker Name</label><input className="input-field" value={form.speaker_name} onChange={(e)=>setForm({...form,speaker_name:e.target.value})} /></div>
          <div><label className="input-label">Speaker Title</label><input className="input-field" value={form.speaker_title} onChange={(e)=>setForm({...form,speaker_title:e.target.value})} /></div>
          <div><label className="input-label">Date</label><input type="date" className="input-field" value={form.webinar_date || ''} onChange={(e)=>setForm({...form,webinar_date:e.target.value})} /></div>
          <div><label className="input-label">Start Time</label><input className="input-field" value={form.start_time} onChange={(e)=>setForm({...form,start_time:e.target.value})} placeholder="e.g. 5:00 PM" /></div>
          <div><label className="input-label">Duration</label><input className="input-field" value={form.duration} onChange={(e)=>setForm({...form,duration:e.target.value})} placeholder="e.g. 60 minutes" /></div>
          <div><label className="input-label">Registration Status</label><select className="input-field" value={form.registration_status} onChange={(e)=>setForm({...form,registration_status:e.target.value})}><option value="open">Open</option><option value="closed">Closed</option></select></div>
          <div><label className="input-label">Active</label><select className="input-field" value={form.is_active} onChange={(e)=>setForm({...form,is_active:Number(e.target.value)})}><option value={1}>Active</option><option value={0}>Inactive</option></select></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="input-label">Webinar Image</label><input className="input-field mb-2" value={form.image_url} onChange={(e)=>setForm({...form,image_url:e.target.value})} placeholder="Image URL or upload" /><input type="file" accept="image/*" onChange={(e)=>upload(e.target.files?.[0],'image_url')} />{form.image_url && <img src={getImageUrl(form.image_url)} alt="" className="mt-2 h-28 rounded-lg object-cover border border-line" />}</div>
          <div><label className="input-label">Speaker Photo</label><input className="input-field mb-2" value={form.speaker_image_url} onChange={(e)=>setForm({...form,speaker_image_url:e.target.value})} placeholder="Image URL or upload" /><input type="file" accept="image/*" onChange={(e)=>upload(e.target.files?.[0],'speaker_image_url')} />{form.speaker_image_url && <img src={getImageUrl(form.speaker_image_url)} alt="" className="mt-2 h-28 rounded-lg object-cover border border-line" />}</div>
        </div>
        <div className="flex gap-3"><button type="submit" className="btn-primary">{editing ? 'Update Webinar' : 'Create Webinar'}</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>

      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line font-heading font-bold text-ink">All Webinars</div>
        <div className="divide-y divide-line">
          {items.length === 0 ? <div className="p-8 text-sm text-muted">No webinars yet.</div> : items.map((it) => (
            <div key={it.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
              {it.image_url ? <img src={getImageUrl(it.image_url)} alt="" className="h-20 w-full sm:w-32 object-cover rounded-lg border border-line" /> : <div className="h-20 w-full sm:w-32 rounded-lg bg-[#F6F6F6] border border-line" />}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-ink">{it.title}</p>
                <p className="text-sm text-muted mt-1">{it.speaker_name || 'Speaker TBA'} • {it.webinar_date ? String(it.webinar_date).slice(0,10) : 'Date TBA'} {it.start_time ? `• ${it.start_time}` : ''}</p>
                <p className="text-xs text-muted mt-1">Registration: {it.registration_status} • {it.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div className="flex gap-2"><button onClick={()=>edit(it)} className="px-3 py-2 text-sm rounded-md border border-line hover:border-primary hover:text-primary">Edit</button><button onClick={()=>del(it.id)} className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
