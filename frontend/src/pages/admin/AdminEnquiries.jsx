import { useEffect, useState } from 'react';
import { Eye, Trash2, Phone, Mail, MessageCircle, Pencil, Download, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../api';
import { Modal } from './AdminDepartments';

const STATUS_OPTIONS = ['New', 'Contacted', 'Interested', 'Joined', 'Closed'];

export default function AdminEnquiries() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, interested: 0, joined: 0 });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(false);

  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [department, setDepartment] = useState('all');
  const [course, setCourse] = useState('all');
  const [mode, setMode] = useState('all');
  const [durationType, setDurationType] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);

  const load = async (opts = {}) => {
    setLoading(true);
    try {
      const params = {
        page: opts.page || page,
        limit: 10,
        q: q.trim(),
        status,
        category: categoryFilter,
        department,
        course,
        training_mode: mode,
        duration_type: durationType,
        from,
        to,
      };
      const { data } = await api.get('/admin/enquiries', { params });
      setItems(data.data || []);
      setStats(data.stats || { total: 0, new: 0, contacted: 0, interested: 0, joined: 0 });
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0, limit: 10 });
    } catch (e) {
      // fallback for older response shape
      try {
        const { data } = await api.get('/enquiries');
        const arr = Array.isArray(data) ? data : [];
        setItems(arr);
      } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { api.get('/departments').then(r => setDepartments(r.data || [])).catch(() => {}); }, []);
  useEffect(() => { api.get('/courses?include_unavailable=1').then(r => setCourses(r.data || [])).catch(() => {}); }, []);

  useEffect(() => { load({ page: 1 }); setPage(1); /* eslint-disable-next-line */ }, [status, categoryFilter, department, course, mode, durationType, from, to]);
  useEffect(() => { load({ page }); /* eslint-disable-next-line */ }, [page]);

  // polling for new enquiries
  useEffect(() => {
    const t = setInterval(() => { load({ page }); }, 15000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [page, q, status, categoryFilter, department, course, mode, durationType, from, to]);

  const onSearch = (e) => { e.preventDefault(); setPage(1); load({ page: 1 }); };

  const openDetail = async (enq) => {
    try {
      const { data } = await api.get(`/admin/enquiries/${enq.id}`);
      setSelected(data);
    } catch {
      setSelected(enq);
    }
    setEditing(false);
  };

  const updateStatus = async (id, enquiry_status) => {
    await api.put(`/admin/enquiries/${id}`, { enquiry_status }).catch(() => {});
    setSelected((s) => (s && s.id === id ? { ...s, enquiry_status } : s));
    load({ page });
  };

  const remove = async (id) => {
    if (!confirm('Delete this enquiry? This action cannot be undone.')) return;
    await api.delete(`/admin/enquiries/${id}`).then(() => { setSelected(null); load({ page }); }).catch(() => {});
  };

  const startEdit = () => {
    setEditForm({
      student_name: selected.student_name || '',
      mobile: selected.mobile || '',
      email: selected.email || '',
      college_name: selected.college_name || '',
      degree: selected.degree || '',
      department: selected.department || '',
      department_name: selected.department_name || selected.department || '',
      category_name: selected.category_name || '',
      year_of_study: selected.year_of_study || '',
      course_name: selected.course_name || '',
      training_mode: selected.training_mode || 'Offline',
      preferred_duration_type: selected.preferred_duration_type || '',
      preferred_duration_value: selected.preferred_duration_value || '',
      preferred_start_date: selected.preferred_start_date ? String(selected.preferred_start_date).slice(0,10) : '',
      message: selected.message || '',
      enquiry_status: selected.enquiry_status || 'New',
    });
    setEditing(true);
  };

  const saveEdit = async () => {
    try {
      await api.put(`/admin/enquiries/${selected.id}`, editForm);
      setSelected((s) => ({ ...s, ...editForm }));
      setEditing(false);
      load({ page });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update enquiry');
    }
  };

  const exportExcel = async () => {
    try {
      const params = { status, category: categoryFilter, department, course, training_mode: mode, duration_type: durationType, from, to, q: q.trim() };
      const res = await api.get('/admin/enquiries/export', { params, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `s3-academy-enquiries-${Date.now()}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export enquiries. Please try again.');
    }
  };

  const resetFilters = () => {
    setQ(''); setStatus('all'); setCategoryFilter('all'); setDepartment('all'); setCourse('all'); setMode('all'); setDurationType('all'); setFrom(''); setTo(''); setPage(1);
    setTimeout(() => load({ page: 1 }), 0);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="section-label mb-2">Manage</p>
          <h1 className="font-heading text-3xl font-extrabold text-ink">Student Enquiries</h1>
          <p className="text-muted mt-2">View, manage and export student course enquiries.</p>
        </div>
        <button onClick={exportExcel} className="btn-primary self-start"><Download size={16} /> Export to Excel</button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <SummaryCard label="Total Enquiries" value={stats.total} />
        <SummaryCard label="New Enquiries" value={stats.new} highlight />
        <SummaryCard label="Contacted" value={stats.contacted} />
        <SummaryCard label="Interested" value={stats.interested} />
        <SummaryCard label="Joined Students" value={stats.joined} />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-line p-4 mb-5">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <form onSubmit={onSearch} className="xl:col-span-2">
            <label className="input-label">Search</label>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="input-field pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or mobile number" />
            </div>
          </form>
          <div>
            <label className="input-label">Status</label>
            <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All Status</option>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Category</label>
            <select className="input-field" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              <option value="Engineering">Engineering</option>
              <option value="Arts & Science">Arts &amp; Science</option>
            </select>
          </div>
          <div>
            <label className="input-label">Department</label>
            <select className="input-field" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="all">All Departments</option>
              {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Course</label>
            <select className="input-field" value={course} onChange={(e) => setCourse(e.target.value)}>
              <option value="all">All Courses</option>
              {courses.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Training Mode</label>
            <select className="input-field" value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="all">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="input-label">Duration Type</label>
            <select className="input-field" value={durationType} onChange={(e) => setDurationType(e.target.value)}>
              <option value="all">All Durations</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3">
          <div>
            <label className="input-label">From Date</label>
            <input type="date" className="input-field" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className="input-label">To Date</label>
            <input type="date" className="input-field" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div className="flex items-end gap-2 sm:col-span-2">
            <button onClick={onSearch} className="btn-primary py-3 flex-1">Search</button>
            <button onClick={resetFilters} className="btn-outline py-3">Reset</button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1100px]">
            <thead className="bg-[#FCFAF8] border-b border-line">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-ink">Ref</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Student</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Mobile</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Category</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Department / Course</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Mode</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Preferred Duration</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-ink">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-ink">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading && items.length === 0 && <tr><td colSpan="10" className="px-5 py-10 text-center text-muted">Loading enquiries...</td></tr>}
              {!loading && items.length === 0 && <tr><td colSpan="10" className="px-5 py-10 text-center text-muted">No enquiries found.</td></tr>}
              {items.map((e) => (
                <tr key={e.id} className={`hover:bg-[#FFFDFB] ${e.is_read === 0 ? 'bg-[#FFF9F4]' : ''}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink text-xs">{e.enquiry_reference || `#${e.id}`}</p>
                    {e.is_read === 0 && <span className="inline-block mt-1 text-[10px] font-semibold text-primary">NEW</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{e.student_name || e.name}</p>
                    <p className="text-xs text-muted truncate max-w-[160px]">{e.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink whitespace-nowrap">{e.mobile}</td>
                  <td className="px-4 py-3 text-muted">{e.category_name || inferCategory(e.department)}</td>
                  <td className="px-4 py-3">
                    <p className="text-ink">{e.department_name || e.department || '-'}</p>
                    <p className="text-xs text-muted">{e.course_name || e.interested_course || '-'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${e.training_mode === 'Online' ? 'bg-[#F0F7FF] text-[#2F6FB3] border-[#D8E8FA]' : 'bg-primary-light text-primary border-[#FADFC8]'}`}>
                      {e.training_mode || '-'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{formatDuration(e.preferred_duration_type, e.preferred_duration_value)}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{formatDate(e.created_at)}</td>
                  <td className="px-4 py-3"><StatusBadge status={e.enquiry_status || e.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openDetail(e)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30" title="View"><Eye size={15} /></button>
                      <a href={`tel:${e.mobile}`} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30" title="Call"><Phone size={15} /></a>
                      <a href={`https://wa.me/91${String(e.mobile||'').replace(/[^0-9]/g,'').slice(-10)}`} target="_blank" rel="noreferrer" className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-primary hover:border-primary/30" title="WhatsApp"><MessageCircle size={15} /></a>
                      <button onClick={() => remove(e.id)} className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-line text-muted hover:text-red-600 hover:border-red-200" title="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-line flex items-center justify-between gap-4 flex-wrap">
          <p className="text-sm text-muted">Showing {items.length} of {pagination.total} enquiries</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line text-muted disabled:opacity-40"><ChevronLeft size={16} /></button>
            <span className="text-sm text-muted px-2">Page {pagination.page} of {pagination.totalPages}</span>
            <button disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)} className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-line text-muted disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

      {selected && (
        <Modal title={editing ? 'Edit Enquiry' : 'Enquiry Details'} onClose={() => { setSelected(null); setEditing(false); }} wide>
          {!editing ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-xs font-semibold text-primary mb-1">{selected.enquiry_reference || `#${selected.id}`}</p>
                  <h4 className="font-heading font-bold text-xl text-ink">{selected.student_name}</h4>
                  <p className="text-sm text-muted mt-1">Submitted: {formatDateTime(selected.created_at)}</p>
                </div>
                <StatusBadge status={selected.enquiry_status} />
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <Detail label="Student Name" value={selected.student_name} />
                <Detail label="Mobile Number" value={selected.mobile} />
                <Detail label="Email Address" value={selected.email} />
                <Detail label="College Name" value={selected.college_name} />
                <Detail label="Degree" value={selected.degree} />
                <Detail label="Year of Study" value={selected.year_of_study} />
                <Detail label="Category" value={selected.category_name || inferCategory(selected.department_name || selected.department)} />
                <Detail label="Department" value={selected.department_name || selected.department} />
                <Detail label="Selected Course" value={selected.course_name} />
                <Detail label="Training Mode" value={selected.training_mode} />
                <Detail label="Preferred Duration" value={formatDuration(selected.preferred_duration_type, selected.preferred_duration_value)} />
                <Detail label="Preferred Start Date" value={formatDateOnly(selected.preferred_start_date)} />
              </div>

              {selected.message && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">Message</p>
                  <p className="text-sm text-ink bg-[#FAFAFA] border border-line rounded-lg p-4 leading-relaxed whitespace-pre-line">{selected.message}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <a href={`tel:${selected.mobile}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line text-sm font-medium text-ink hover:border-primary/30"><Phone size={14} className="text-primary" /> Call</a>
                <a href={`https://wa.me/${String(selected.mobile||'').replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line text-sm font-medium text-ink hover:border-primary/30"><MessageCircle size={14} className="text-primary" /> WhatsApp</a>
                <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line text-sm font-medium text-ink hover:border-primary/30"><Mail size={14} className="text-primary" /> Email</a>
                <button onClick={startEdit} className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-line text-sm font-medium text-ink hover:border-primary/30"><Pencil size={14} className="text-primary" /> Edit</button>
              </div>

              <div className="pt-4 border-t border-line">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Update Status</p>
                <div className="flex gap-2 flex-wrap">
                  {STATUS_OPTIONS.map((s) => (
                    <button key={s} onClick={() => updateStatus(selected.id, s)} className={`px-4 py-2 rounded-md text-sm font-medium border ${ (selected.enquiry_status||'New')===s ? 'bg-primary text-white border-primary' : 'bg-white text-muted border-line hover:border-primary/30'}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <EditField label="Student Name" value={editForm.student_name} onChange={v => setEditForm(f=>({...f, student_name:v}))} />
                <EditField label="Mobile" value={editForm.mobile} onChange={v => setEditForm(f=>({...f, mobile:v}))} />
                <EditField label="Email" value={editForm.email} onChange={v => setEditForm(f=>({...f, email:v}))} />
                <EditField label="College Name" value={editForm.college_name} onChange={v => setEditForm(f=>({...f, college_name:v}))} />
                <EditField label="Degree" value={editForm.degree} onChange={v => setEditForm(f=>({...f, degree:v}))} />
                <EditField label="Category" value={editForm.category_name} onChange={v => setEditForm(f=>({...f, category_name:v}))} />
                <EditField label="Department" value={editForm.department_name} onChange={v => setEditForm(f=>({...f, department_name:v, department:v}))} />
                <EditField label="Year of Study" value={editForm.year_of_study} onChange={v => setEditForm(f=>({...f, year_of_study:v}))} />
                <EditField label="Course Name" value={editForm.course_name} onChange={v => setEditForm(f=>({...f, course_name:v}))} />
                <div>
                  <label className="input-label">Training Mode</label>
                  <select className="input-field" value={editForm.training_mode} onChange={e => setEditForm(f=>({...f, training_mode:e.target.value}))}>
                    <option value="Online">Online</option>
                    <option value="Offline">Offline</option>
                  </select>
                </div>
                <div>
                  <label className="input-label">Preferred Duration Type</label>
                  <select className="input-field" value={editForm.preferred_duration_type || ''} onChange={e => setEditForm(f=>({...f, preferred_duration_type:e.target.value}))}>
                    <option value="">Select</option>
                    <option value="weeks">Weeks</option>
                    <option value="months">Months</option>
                  </select>
                </div>
                <EditField label="Preferred Duration Value" value={editForm.preferred_duration_value} onChange={v => setEditForm(f=>({...f, preferred_duration_value:v}))} />
                <div>
                  <label className="input-label">Preferred Start Date</label>
                  <input type="date" className="input-field" value={editForm.preferred_start_date || ''} onChange={e => setEditForm(f=>({...f, preferred_start_date:e.target.value}))} />
                </div>
                <div>
                  <label className="input-label">Status</label>
                  <select className="input-field" value={editForm.enquiry_status} onChange={e => setEditForm(f=>({...f, enquiry_status:e.target.value}))}>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="input-label">Message</label>
                <textarea className="input-field resize-none" rows={3} value={editForm.message || ''} onChange={e => setEditForm(f=>({...f, message:e.target.value}))} />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveEdit} className="btn-primary">Save Changes</button>
                <button onClick={() => setEditing(false)} className="btn-outline">Cancel</button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({ label, value, highlight }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? 'bg-primary-light border-[#F5DCC7]' : 'bg-white border-line'}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className={`mt-2 font-heading text-2xl font-extrabold ${highlight ? 'text-primary' : 'text-ink'}`}>{value ?? 0}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const s = status || 'New';
  const map = {
    'New': 'bg-[#FFF3E8] text-primary border-[#FADFC8]',
    'Contacted': 'bg-[#F0F7FF] text-[#2F6FB3] border-[#D8E8FA]',
    'Interested': 'bg-[#F3F9F1] text-[#4F7A3A] border-[#DCEBD5]',
    'Joined': 'bg-[#EEF9F0] text-[#2E7D4F] border-[#D2ECD8]',
    'Closed': 'bg-[#F5F5F5] text-[#666] border-[#E5E5E5]',
    // legacy
    'new': 'bg-[#FFF3E8] text-primary border-[#FADFC8]',
    'contacted': 'bg-[#F0F7FF] text-[#2F6FB3] border-[#D8E8FA]',
    'closed': 'bg-[#F5F5F5] text-[#666] border-[#E5E5E5]',
  };
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${map[s] || map['New']}`}>{s}</span>;
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">{label}</p>
      <p className="text-ink break-words">{value || '-'}</p>
    </div>
  );
}

function EditField({ label, value, onChange }) {
  return (
    <div>
      <label className="input-label">{label}</label>
      <input className="input-field" value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function formatDate(d) {
  if (!d) return '-';
  const dt = new Date(d);
  if (isNaN(dt)) return '-';
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function formatDateTime(d) {
  if (!d) return '-';
  const dt = new Date(d);
  if (isNaN(dt)) return '-';
  return dt.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function formatDateOnly(d) {
  if (!d) return '-';
  const dt = new Date(d);
  if (isNaN(dt)) return String(d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDuration(type, value) {
  if (!value || !type) return '-';
  const n = Number(value);
  if (!n) return '-';
  if (type === 'months') return `${n} ${n === 1 ? 'Month' : 'Months'}`;
  return `${n} ${n === 1 ? 'Week' : 'Weeks'}`;
}

function inferCategory(departmentName) {
  const name = (departmentName || '').toLowerCase();
  if (!name) return '-';
  const eng = ['cse', 'it', 'eee', 'ece', 'civil', 'mech'];
  if (eng.some(k => name.includes(k))) return 'Engineering';
  return 'Arts & Science';
}
