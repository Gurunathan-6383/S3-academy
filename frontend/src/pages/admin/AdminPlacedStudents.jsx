import { useEffect, useState } from 'react';
import api, { getImageUrl } from '../../api';

const empty = { name: '', photo_url: '', course_completed: '', company_name: '', job_role: '', placement_year: '', display_order: 0, is_active: 1 };

export default function AdminPlacedStudents() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);

  const load = async () => { try { const r = await api.get('/placed-students', { params: { all: 1 } }); setItems(Array.isArray(r.data) ? r.data : []); } catch { setItems([]); } };
  useEffect(() => { load(); }, []);

  const upload = async (file) => {
    if (!file) return;
    const fd = new FormData(); fd.append('image', file);
    const r = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setForm((p) => ({ ...p, photo_url: r.data.url || r.data.path || '' }));
  };
  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await api.put(`/placed-students/${editing}`, form); else await api.post('/placed-students', form);
      setForm(empty); setEditing(null); load();
    } catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
  };
  const edit = (it) => { setEditing(it.id); setForm({ ...empty, ...it }); window.scrollTo({top:0,behavior:'smooth'}); };
  const del = async (id) => { if (!confirm('Delete this record?')) return; await api.delete(`/placed-students/${id}`); load(); };

  return (
    <div>
      <div className="mb-6"><p className="section-label mb-2">Placements</p><h1 className="font-heading text-3xl font-extrabold text-ink">Placed Students</h1><p className="text-muted mt-2">Add and manage placed student profiles.</p></div>
      <form onSubmit={submit} className="bg-white border border-line rounded-xl p-5 sm:p-6 mb-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="input-label">Student Name *</label><input className="input-field" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} required /></div>
          <div><label className="input-label">Course Completed</label><input className="input-field" value={form.course_completed} onChange={(e)=>setForm({...form,course_completed:e.target.value})} /></div>
          <div><label className="input-label">Company Name</label><input className="input-field" value={form.company_name} onChange={(e)=>setForm({...form,company_name:e.target.value})} /></div>
          <div><label className="input-label">Job Role</label><input className="input-field" value={form.job_role} onChange={(e)=>setForm({...form,job_role:e.target.value})} /></div>
          <div><label className="input-label">Placement Year</label><input className="input-field" value={form.placement_year} onChange={(e)=>setForm({...form,placement_year:e.target.value})} placeholder="2026" /></div>
          <div><label className="input-label">Display Order</label><input type="number" className="input-field" value={form.display_order} onChange={(e)=>setForm({...form,display_order:Number(e.target.value)})} /></div>
          <div><label className="input-label">Status</label><select className="input-field" value={form.is_active} onChange={(e)=>setForm({...form,is_active:Number(e.target.value)})}><option value={1}>Published</option><option value={0}>Hidden</option></select></div>
        </div>
        <div><label className="input-label">Photo</label><input className="input-field mb-2" value={form.photo_url} onChange={(e)=>setForm({...form,photo_url:e.target.value})} placeholder="Photo URL or upload" /><input type="file" accept="image/*" onChange={(e)=>upload(e.target.files?.[0])} />{form.photo_url && <img src={getImageUrl(form.photo_url)} alt="" className="mt-2 h-28 w-28 object-cover rounded-lg border border-line" />}</div>
        <div className="flex gap-3"><button type="submit" className="btn-primary">{editing ? 'Update' : 'Add Student'}</button>{editing && <button type="button" className="btn-outline" onClick={()=>{setEditing(null);setForm(empty);}}>Cancel</button>}</div>
      </form>
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line font-heading font-bold text-ink">Placed Students</div>
        <div className="divide-y divide-line">
          {items.length === 0 ? <div className="p-8 text-sm text-muted">No records yet.</div> : items.map((it) => (
            <div key={it.id} className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
              {it.photo_url ? <img src={getImageUrl(it.photo_url)} alt="" className="h-16 w-16 rounded-full object-cover border border-line" /> : <div className="h-16 w-16 rounded-full bg-primary-light border border-line" />}
              <div className="flex-1"><p className="font-semibold text-ink">{it.name} <span className="text-xs text-muted font-normal">({it.placement_year || 'Year N/A'})</span></p><p className="text-sm text-muted">{it.job_role || 'Role'} {it.company_name ? `at ${it.company_name}` : ''}</p><p className="text-xs text-muted mt-1">{it.course_completed || ''}</p></div>
              <div className="flex gap-2"><button onClick={()=>edit(it)} className="px-3 py-2 text-sm rounded-md border border-line hover:border-primary hover:text-primary">Edit</button><button onClick={()=>del(it.id)} className="px-3 py-2 text-sm rounded-md border border-red-200 text-red-600 hover:bg-red-50">Delete</button></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
