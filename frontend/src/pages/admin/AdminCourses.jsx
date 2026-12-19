import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import api, { getImageUrl } from '../../api';
import { Modal } from './AdminDepartments';

const empty = {
  name: '', slug: '', department_id: '', category: 'engineering', short_description: '', description: '',
  what_you_learn: '', syllabus: '', topics: '', duration: '', mode: 'Offline / Online', image: '', images: '', featured: 0,
  availability: 'Available', online_available: 1, offline_available: 1,
  level: 'Basic to Advanced', technologies: '', projects: '', benefits: '',
  certification: 'Course completion certificate', placement_support: 'Placement assistance and career guidance available.', faq: '',
};

export default function AdminCourses() {
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState('all');

  const load = () => {
    api.get('/courses?include_unavailable=1').then((r) => {
      const approved = new Set([
        'python programming – basic & advanced',
        'python programming - basic & advanced',
        'python with ai & machine learning',
        'spss training',
        'matlab training',
        'full stack development',
        'digital marketing',
      ]);
      const rows = (r.data || []).filter((c) => {
        const name = String(c.name || '').toLowerCase().trim();
        const slug = String(c.slug || '').toLowerCase().trim();
        return approved.has(name) || [
          'python-programming-basic-advanced',
          'python-with-ai-machine-learning',
          'spss-training',
          'matlab-training',
          'full-stack-development',
          'digital-marketing',
        ].includes(slug);
      });
      setItems(rows);
    }).catch(() => {});
    api.get('/departments').then((r) => setDepartments(r.data || [])).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditing(null); setShow(true); };
  const openEdit = (c) => {
    setForm({
      ...empty,
      ...c,
      department_id: c.department_id || '',
      featured: c.featured ? 1 : 0,
      online_available: Number(c.online_available ?? 1),
      offline_available: Number(c.offline_available ?? 1),
      is_active: Number(c.is_active ?? 1),
    });
    setEditing(c.id);
    setShow(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, department_id: form.department_id ? Number(form.department_id) : null };
      if (editing) await api.put(`/courses/${editing}`, payload);
      else await api.post('/courses', payload);
      setShow(false); load();
    } catch (err) { alert(err.response?.data?.message || 'Save failed'); }
    finally { setLoading(false); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this course?')) return;
    await api.delete(`/courses/${id}`).then(load).catch((err) => alert(err.response?.data?.message || 'Delete failed'));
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
    } catch (err) {
      alert(err.response?.data?.message || 'Image upload failed');
    } finally { setUploading(false); }
  };

  const filtered = items.filter((c) => filter === 'all' || c.category === filter);
  const deptOptions = departments.filter((d) => d.category === form.category);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">Manage</p>
          <h1 className="font-heading text-3xl font-extrabold text-ink">Courses</h1>
          <p className="text-muted mt-2">Add and manage course details, images, syllabus, FAQs, and availability.</p>
        </div>
        <button onClick={openNew} className="btn-primary self-start"><Plus size={16} /> Add Course</button>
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
                <th className="text-left px-5 py-3 font-semibold text-ink">Course</th>
                <th className="text-left px-5 py-3 font-semibold text-ink">Department</th>
                <th className="text-left px-5 py-3 font-semibold text-ink hidden md:table-cell">Duration</th>
                <th className="text-left px-5 py-3 font-semibold text-ink hidden lg:table-cell">Mode</th>
                <th className="text-right px-5 py-3 font-semibold text-ink">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 && <tr><td colSpan="5" className="px-5 py-10 text-center text-muted">No courses found.</td></tr>}
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#FFFDFB]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-md bg-primary-light border border-[#F2E2D2] overflow-hidden flex items-center justify-center shrink-0">
                        {c.image ? <img src={getImageUrl(c.image)} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={16} className="text-primary" />}
                      </div>
                      <div>
                        <p className="font-medium text-ink">{c.name}</p>
                        <p className="text-[11px] text-muted capitalize">
                          {c.category === 'arts-science' ? 'Arts & Science' : 'Engineering'}
                          {c.featured ? ' • Featured' : ''}
                          {String(c.availability).toLowerCase() === 'unavailable' ? ' • Unavailable' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted">{c.department_name || '-'}</td>
                  <td className="px-5 py-3 text-muted hidden md:table-cell">{c.duration || '-'}</td>
                  <td className="px-5 py-3 text-muted hidden lg:table-cell">{c.mode || '-'}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(c)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30"><Pencil size={15} /></button>
                      <button onClick={() => remove(c.id)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-red-600 hover:border-red-200"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {show && (
        <Modal title={editing ? 'Edit Course' : 'Add Course'} onClose={() => setShow(false)} wide>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="input-label">Course Name *</label><input className="input-field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div><label className="input-label">Slug (optional)</label><input className="input-field" value={form.slug || ''} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-from-name" /></div>
              <div><label className="input-label">Category *</label><select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, department_id: '' })}><option value="engineering">Engineering</option><option value="arts-science">Arts & Science</option></select></div>
              <div><label className="input-label">Department *</label><select className="input-field" value={form.department_id} onChange={(e) => setForm({ ...form, department_id: e.target.value })} required><option value="">Select department</option>{deptOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
              <div><label className="input-label">Duration</label><input className="input-field" value={form.duration || ''} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 8 Weeks / 40 Hours" /></div>
              <div><label className="input-label">Level</label><input className="input-field" value={form.level || ''} onChange={(e) => setForm({ ...form, level: e.target.value })} placeholder="Basic / Advanced / Basic to Advanced" /></div>
              <div><label className="input-label">Training Mode</label><select className="input-field" value={form.mode || 'Offline / Online'} onChange={(e) => setForm({ ...form, mode: e.target.value })}><option>Offline / Online</option><option>Offline</option><option>Online</option></select></div>
              <div className="flex items-end"><label className="inline-flex items-center gap-2 text-sm text-ink pb-3"><input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#F47B20]" />Show as featured on home page</label></div>
            </div>

            <div><label className="input-label">Short Description</label><input className="input-field" value={form.short_description || ''} onChange={(e) => setForm({ ...form, short_description: e.target.value })} placeholder="One-line summary" /></div>
            <div><label className="input-label">Full Description</label><textarea className="input-field resize-none" rows={4} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Course description" /></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="input-label">Topics Covered (one per line)</label><textarea className="input-field resize-none" rows={4} value={form.topics || ''} onChange={(e) => setForm({ ...form, topics: e.target.value })} /></div>
              <div><label className="input-label">Technologies Covered (one per line)</label><textarea className="input-field resize-none" rows={4} value={form.technologies || ''} onChange={(e) => setForm({ ...form, technologies: e.target.value })} /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="input-label">Course Syllabus (one per line)</label><textarea className="input-field resize-none" rows={5} value={form.syllabus || ''} onChange={(e) => setForm({ ...form, syllabus: e.target.value })} placeholder={"Module 1: Basics\nModule 2: Practice\nModule 3: Project"} /></div>
              <div><label className="input-label">What Students Will Learn (one per line)</label><textarea className="input-field resize-none" rows={5} value={form.what_you_learn || ''} onChange={(e) => setForm({ ...form, what_you_learn: e.target.value })} /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="input-label">Projects / Practical Training (one per line)</label><textarea className="input-field resize-none" rows={4} value={form.projects || ''} onChange={(e) => setForm({ ...form, projects: e.target.value })} /></div>
              <div><label className="input-label">Benefits (one per line)</label><textarea className="input-field resize-none" rows={4} value={form.benefits || ''} onChange={(e) => setForm({ ...form, benefits: e.target.value })} /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="input-label">Certification</label><input className="input-field" value={form.certification || ''} onChange={(e) => setForm({ ...form, certification: e.target.value })} /></div>
              <div><label className="input-label">Placement Assistance</label><input className="input-field" value={form.placement_support || ''} onChange={(e) => setForm({ ...form, placement_support: e.target.value })} /></div>
            </div>
            <div><label className="input-label">FAQ (one per line, format: Question? Answer)</label><textarea className="input-field resize-none" rows={4} value={form.faq || ''} onChange={(e) => setForm({ ...form, faq: e.target.value })} placeholder={"Who can join? Students and freshers can join.\nIs certificate provided? Yes."} /></div>

            <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-line">
              <div><label className="input-label">Course Availability</label><select className="input-field" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}><option value="Available">Available</option><option value="Unavailable">Unavailable</option></select></div>
              <label className="inline-flex items-center gap-2 text-sm text-ink pt-7"><input type="checkbox" checked={!!form.online_available} onChange={(e) => setForm({ ...form, online_available: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#F47B20]" />Online mode available</label>
              <label className="inline-flex items-center gap-2 text-sm text-ink pt-7"><input type="checkbox" checked={!!form.offline_available} onChange={(e) => setForm({ ...form, offline_available: e.target.checked ? 1 : 0 })} className="h-4 w-4 accent-[#F47B20]" />Offline mode available</label>
            </div>

            <div>
              <label className="input-label">Course Image / Banner</label>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="h-28 w-40 rounded-lg border border-line bg-[#FAFAFA] overflow-hidden flex items-center justify-center shrink-0">
                  {form.image ? <img src={getImageUrl(form.image)} alt="preview" className="w-full h-full object-cover" /> : <ImageIcon size={24} className="text-muted" />}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-line bg-white text-sm font-medium text-ink hover:border-primary/30 cursor-pointer">
                    <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Image'}
                    <input type="file" accept="image/*" className="hidden" onChange={uploadImage} disabled={uploading} />
                  </label>
                  <input className="input-field" value={form.image || ''} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="or paste image URL / path" />
                </div>
              </div>
            </div>
            <div>
              <label className="input-label">Additional Course Images (one URL/path per line)</label>
              <textarea className="input-field resize-none" rows={3} value={form.images || ''} onChange={(e) => setForm({ ...form, images: e.target.value })} placeholder={"https://.../image1.jpg\n/uploads/image2.jpg"} />
              <p className="text-[11px] text-muted mt-1">Optional. These appear as extra course visuals on the details page.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : 'Save Course'}</button>
              <button type="button" onClick={() => setShow(false)} className="btn-outline">Cancel</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
