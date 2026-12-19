import { useEffect, useState } from 'react';
import api from '../../api';

const DEFAULTS = {
  placement_headline: 'We Train You. We Hire You.',
  placement_intro: 'Get trained by our industry professionals at S3 Academy, gain real-time practical experience and explore direct employment opportunities within S3 Technologies.',
  placement_support: '100% Professional Training\nReal-Time Practical Projects\nDirect In-House Hiring Opportunities',
  placement_process: 'Professional Training|Learn industry-relevant technologies directly from our experienced professionals.\nReal-Time Projects|Work on practical projects and gain experience with real development workflows.\nPerformance Evaluation|Evaluate your technical knowledge, practical skills and project performance.\nDirect Hiring at S3 Technologies|Eligible candidates who successfully meet our requirements can get the opportunity to join S3 Technologies.',
  placement_note: 'Training is provided by S3 Technologies through S3 Academy. Hiring opportunities are within our own company and are subject to performance and available vacancies.',
};

const fields = [
  { key: 'placement_headline', label: 'Main Headline', type: 'text', hint: 'Example: We Train You. We Hire You.' },
  { key: 'placement_intro', label: 'Intro Text', type: 'textarea', hint: 'Shown below the headline on the Placements page.' },
  { key: 'placement_support', label: 'Highlight Points (one per line)', type: 'textarea', hint: 'Shown as the 3 highlight cards.' },
  { key: 'placement_process', label: 'Training & Hiring Process Steps (one per line: Title|Description)', type: 'textarea', hint: 'Format: Step Title|Step description' },
  { key: 'placement_note', label: 'Note / Disclaimer', type: 'textarea', hint: 'Use clear, honest wording (subject to performance and available vacancies).' },
];

export default function AdminPlacements() {
  const [data, setData] = useState({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/settings').then((r) => {
      const s = r.data || {};
      const merged = { ...s };
      // Show defaults in form when fields are empty (without overwriting saved values)
      for (const k of Object.keys(DEFAULTS)) { if (!merged[k]) merged[k] = DEFAULTS[k]; }
      setData(merged);
    }).catch(() => { setData({ ...DEFAULTS }); });
  }, []);

  const save = async (e) => {
    e.preventDefault(); setSaving(true); setMsg('');
    try { await api.put('/settings', data); setMsg('Placement content saved.'); }
    catch (err) { alert(err?.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="section-label mb-2">Placements</p>
        <h1 className="font-heading text-3xl font-extrabold text-ink">Placement / Hiring Pathway Content</h1>
        <p className="text-muted mt-2">Manage the S3 Academy training-to-hiring message. Keep it honest: hiring opportunities are within S3 Technologies and subject to performance and available vacancies.</p>
      </div>
      {msg && <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{msg}</div>}
      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 sm:p-6 grid gap-4 max-w-4xl">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="input-label">{f.label}</label>
            {f.hint && <p className="text-[11px] text-muted mb-2">{f.hint}</p>}
            {f.type === 'textarea' ? (
              <textarea className="input-field min-h-[140px]" value={data[f.key] || ''} onChange={(e)=>setData({...data,[f.key]:e.target.value})} />
            ) : (
              <input className="input-field" value={data[f.key] || ''} onChange={(e)=>setData({...data,[f.key]:e.target.value})} />
            )}
          </div>
        ))}
        <div><button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Placement Content'}</button></div>
      </form>
    </div>
  );
}
