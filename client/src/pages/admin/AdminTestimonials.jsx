import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import api from '../../api';
import { Modal } from './AdminDepartments';

const empty = { name: '', course: '', message: '', rating: 5 };

export default function AdminTestimonials() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/testimonials').then((r) => setItems(r.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditing(null); setShow(true); };
  const openEdit = (t) => { setForm({ name: t.name || '', course: t.course || '', message: t.message || '', rating: t.rating || 5 }); setEditing(t.id); setShow(true); };

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) await api.put(`/testimonials/${editing}`, form);
      else await api.post('/testimonials', form);
      setShow(false); load();
    } catch (err) { alert(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this testimonial?')) return;
    await api.delete(`/testimonials/${id}`).then(load).catch(() => {});
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">Manage</p>
          <h1 className="font-heading text-3xl font-extrabold text-ink">Testimonials</h1>
          <p className="text-muted mt-2">Manage student reviews shown on the home page.</p>
        </div>
        <button onClick={openNew} className="btn-primary self-start"><Plus size={16} /> Add Testimonial</button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.length === 0 && <div className="col-span-full bg-white rounded-xl border border-line p-10 text-center text-muted">No testimonials yet.</div>}
        {items.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-line p-6">
            <div className="flex gap-1 mb-3">
              {Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={14} className="fill-primary text-primary" />)}
            </div>
            <p className="text-sm text-muted leading-relaxed">"{t.message}"</p>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary-light text-primary flex items-center justify-center font-heading font-bold text-sm">{(t.name || 'S').charAt(0)}</div>
                <div>
                  <p className="font-semibold text-sm text-ink">{t.name}</p>
                  <p className="text-xs text-muted">{t.course}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(t)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30"><Pencil size={14} /></button>
                <button onClick={() => remove(t.id)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-red-600 hover:border-red-200"><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <Modal title={editing ? 'Edit Testimonial' : 'Add Testimonial'} onClose={() => setShow(false)}>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="input-label">Student Name *</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="input-label">Course / Program</label>
              <input className="input-field" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} placeholder="e.g. Python Programming" />
            </div>
            <div>
              <label className="input-label">Review Message *</label>
              <textarea className="input-field resize-none" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
            </div>
            <div>
              <label className="input-label">Rating</label>
              <select className="input-field" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                {[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} Star{r>1?'s':''}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Testimonial'}</button>
              <button type="button" onClick={() => setShow(false)} className="btn-outline">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
