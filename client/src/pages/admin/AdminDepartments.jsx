import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../api';

const empty = { name: '', category: 'engineering', description: '', display_order: 0 };

export default function AdminDepartments() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = () => api.get('/departments').then((r) => setItems(r.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditing(null); setShow(true); };
  const openEdit = (d) => { setForm({ name: d.name, category: d.category, description: d.description || '', display_order: d.display_order || 0 }); setEditing(d.id); setShow(true); };

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) await api.put(`/departments/${editing}`, form);
      else await api.post('/departments', form);
      setShow(false); load();
    } catch (err) { alert(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this department? Courses under it will also be removed.')) return;
    await api.delete(`/departments/${id}`).then(load).catch((err) => alert(err.response?.data?.message || 'Delete failed'));
  };

  const filtered = items.filter((d) => filter === 'all' || d.category === filter);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">Manage</p>
          <h1 className="font-heading text-3xl font-extrabold text-ink">Departments</h1>
          <p className="text-muted mt-2">Manage Engineering and Arts &amp; Science departments.</p>
        </div>
        <button onClick={openNew} className="btn-primary self-start"><Plus size={16} /> Add Department</button>
      </div>

      <div className="flex gap-2 mb-5 flex-wrap">
        {[{v:'all',l:'All'}, {v:'engineering',l:'Engineering'}, {v:'arts-science',l:'Arts & Science'}].map((t) => (
          <button key={t.v} onClick={() => setFilter(t.v)} className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${filter===t.v ? 'bg-primary text-white border-primary' : 'bg-white text-muted border-line hover:border-primary/30'}`}>{t.l}</button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FCFAF8] border-b border-line">
              <tr>
                <th className="text-left px-5 py-3 font-semibold text-ink">Name</th>
                <th className="text-left px-5 py-3 font-semibold text-ink">Category</th>
                <th className="text-left px-5 py-3 font-semibold text-ink hidden md:table-cell">Description</th>
                <th className="text-left px-5 py-3 font-semibold text-ink">Order</th>
                <th className="text-right px-5 py-3 font-semibold text-ink">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 && (
                <tr><td colSpan="5" className="px-5 py-10 text-center text-muted">No departments found.</td></tr>
              )}
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-[#FFFDFB]">
                  <td className="px-5 py-3 font-medium text-ink">{d.name}</td>
                  <td className="px-5 py-3"><span className="inline-flex px-2.5 py-1 rounded-full bg-primary-light text-primary text-[11px] font-semibold capitalize">{d.category === 'arts-science' ? 'Arts & Science' : 'Engineering'}</span></td>
                  <td className="px-5 py-3 text-muted hidden md:table-cell max-w-xs truncate">{d.description}</td>
                  <td className="px-5 py-3 text-muted">{d.display_order}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(d)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30"><Pencil size={15} /></button>
                      <button onClick={() => remove(d.id)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-red-600 hover:border-red-200"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {show && (
        <Modal title={editing ? 'Edit Department' : 'Add Department'} onClose={() => setShow(false)}>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="input-label">Department Name *</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. CSE / IT" />
            </div>
            <div>
              <label className="input-label">Category *</label>
              <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="engineering">Engineering</option>
                <option value="arts-science">Arts & Science</option>
              </select>
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea className="input-field resize-none" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" />
            </div>
            <div>
              <label className="input-label">Display Order</label>
              <input type="number" className="input-field" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Department'}</button>
              <button type="button" onClick={() => setShow(false)} className="btn-outline">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export function Modal({ title, children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className={`relative bg-white rounded-2xl border border-line shadow-xl w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-line sticky top-0 bg-white rounded-t-2xl">
          <h3 className="font-heading font-bold text-lg text-ink">{title}</h3>
          <button onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-md text-muted hover:text-ink hover:bg-[#F7F7F7]"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
