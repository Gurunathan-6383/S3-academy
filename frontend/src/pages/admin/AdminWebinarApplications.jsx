import { useEffect, useState } from 'react';
import api from '../../api';

export default function AdminWebinarApplications() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const r = await api.get('/webinar-applications', { params: { q: q || undefined } }); setItems(Array.isArray(r.data) ? r.data : []); }
    catch { setItems([]); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const exportExcel = async () => {
    const res = await api.get('/webinar-applications/export', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement('a'); a.href = url; a.download = `webinar-applications-${Date.now()}.xlsx`; a.click(); window.URL.revokeObjectURL(url);
  };
  const del = async (id) => { if (!confirm('Delete this application?')) return; await api.delete(`/webinar-applications/${id}`); load(); };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div><p className="section-label mb-2">Webinars</p><h1 className="font-heading text-3xl font-extrabold text-ink">Webinar Applications</h1><p className="text-muted mt-2">View and export webinar registrations.</p></div>
        <button onClick={exportExcel} className="btn-outline">Export to Excel</button>
      </div>
      <div className="bg-white border border-line rounded-xl overflow-hidden">
        <div className="p-4 border-b border-line flex gap-3">
          <input className="input-field max-w-sm" placeholder="Search name, mobile, email, topic..." value={q} onChange={(e)=>setQ(e.target.value)} />
          <button onClick={load} className="btn-primary !py-2.5">Search</button>
        </div>
        {loading ? <div className="p-8 text-sm text-muted">Loading...</div> : items.length === 0 ? <div className="p-8 text-sm text-muted">No applications found.</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="bg-[#FAFAFA] text-muted">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Student</th>
                  <th className="text-left px-4 py-3 font-medium">Mobile</th>
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Webinar</th>
                  <th className="text-left px-4 py-3 font-medium">Date/Time</th>
                  <th className="text-left px-4 py-3 font-medium">Applied</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((it) => (
                  <tr key={it.id}>
                    <td className="px-4 py-3 font-medium text-ink">{it.student_name}</td>
                    <td className="px-4 py-3 text-muted">{it.mobile}</td>
                    <td className="px-4 py-3 text-muted">{it.email}</td>
                    <td className="px-4 py-3 text-muted">{it.webinar_topic || '-'}</td>
                    <td className="px-4 py-3 text-muted">{it.webinar_date || '-'} {it.webinar_time || ''}</td>
                    <td className="px-4 py-3 text-muted">{it.created_at ? new Date(it.created_at).toLocaleString('en-IN') : '-'}</td>
                    <td className="px-4 py-3 text-right"><button onClick={()=>del(it.id)} className="text-red-600 hover:underline">Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
