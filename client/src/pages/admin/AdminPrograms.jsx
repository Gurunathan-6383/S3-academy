import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import api, { getImageUrl } from '../../api';
import { Modal } from './AdminDepartments';

const empty = { name: '', description: '', image: '', display_order: 0 };

export default function AdminPrograms() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = () => api.get('/programs').then((r) => setItems(r.data || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditing(null); setShow(true); };
  const openEdit = (p) => { setForm({ name: p.name || '', description: p.description || '', image: p.image || '', display_order: p.display_order || 0 }); setEditing(p.id); setShow(true); };

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) await api.put(`/programs/${editing}`, form);
      else await api.post('/programs', form);
      setShow(false); load();
    } catch (err) { alert(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this program?')) return;
    await api.delete(`/programs/${id}`).then(load).catch((err) => alert(err.response?.data?.message || 'Delete failed'));
  };

  const uploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((f) => ({ ...f, image: data.path || data.url }));
    } catch (err) { alert(err.response?.data?.message || 'Image upload failed'); }
    finally { setUploading(false); }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">Manage</p>
          <h1 className="font-heading text-3xl font-extrabold text-ink">Training Programs</h1>
          <p className="text-muted mt-2">Add and manage training programs shown on the website.</p>
        </div>
        <button onClick={openNew} className="btn-primary self-start"><Plus size={16} /> Add Program</button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {items.length === 0 && <div className="col-span-full bg-white rounded-xl border border-line p-10 text-center text-muted">No programs yet.</div>}
        {items.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-line overflow-hidden">
            <div className="h-40 bg-primary-light flex items-center justify-center overflow-hidden">
              {p.image ? <img src={getImageUrl(p.image)} alt={p.name} className="w-full h-full object-cover" /> : <ImageIcon size={28} className="text-primary/50" />}
            </div>
            <div className="p-5">
              <h3 className="font-heading font-bold text-ink">{p.name}</h3>
              <p className="text-sm text-muted mt-1 line-clamp-2">{p.description}</p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => openEdit(p)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-line text-sm text-muted hover:text-primary hover:border-primary/30"><Pencil size={14} /> Edit</button>
                <button onClick={() => remove(p.id)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-line text-sm text-muted hover:text-red-600 hover:border-red-200"><Trash2 size={14} /> Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {show && (
        <Modal title={editing ? 'Edit Program' : 'Add Program'} onClose={() => setShow(false)}>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="input-label">Program Name *</label>
              <input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="input-label">Description</label>
              <textarea className="input-field resize-none" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" />
            </div>
            <div>
              <label className="input-label">Display Order</label>
              <input type="number" className="input-field" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })} />
            </div>
            <div>
              <label className="input-label">Image</label>
              <div className="flex items-start gap-4">
                <div className="h-20 w-28 rounded-lg border border-line bg-[#FAFAFA] overflow-hidden flex items-center justify-center shrink-0">
                  {form.image ? <img src={getImageUrl(form.image)} alt="preview" className="w-full h-full object-cover" /> : <ImageIcon size={22} className="text-muted" />}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-line bg-white text-sm font-medium text-ink hover:border-primary/30 cursor-pointer">
                    <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={uploading} />
                  </label>
                  <input className="input-field" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="or paste image URL / path" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Program'}</button>
              <button type="button" onClick={() => setShow(false)} className="btn-outline">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
