import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api from '../../api';

const fields = [
  { key: 'phone', label: 'Phone Number', placeholder: '+91 XXXXX XXXXX' },
  { key: 'whatsapp', label: 'WhatsApp Number', placeholder: '+91 XXXXX XXXXX' },
  { key: 'email', label: 'Email Address', placeholder: 'info@s3academy.com' },
  { key: 'address', label: 'Address', placeholder: 'Full address', textarea: true },
  { key: 'working_hours', label: 'Working Hours', placeholder: 'Monday - Saturday: 9:00 AM - 7:00 PM' },
];

const homeFields = [
  { key: 'hero_title', label: 'Hero Title', placeholder: 'Build Your Skills. Shape Your Future.' },
  { key: 'hero_subtitle', label: 'Hero Subtitle', placeholder: 'Practical training...', textarea: true },
  { key: 'about_short', label: 'About (Short)', placeholder: 'Short about text for homepage/footer context', textarea: true },
];

export default function AdminSettings({ onSaved }) {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/settings').then((r) => setSettings(r.data || {})).catch(() => {});
  }, []);

  const set = (k, v) => setSettings((s) => ({ ...s, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await api.put('/settings', settings);
      setMsg('Settings saved successfully.');
      onSaved && onSaved();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <p className="section-label mb-2">Manage</p>
        <h1 className="font-heading text-3xl font-extrabold text-ink">Website Settings</h1>
        <p className="text-muted mt-2">Update contact information and website content.</p>
      </div>

      <form onSubmit={save} className="space-y-6 max-w-4xl">
        {msg && (
          <div className={`rounded-lg px-4 py-3 text-sm border ${msg.includes('success') ? 'bg-[#F2FAF2] text-[#2E6B2E] border-[#D7ECD7]' : 'bg-[#FFF5F5] text-[#B33A3A] border-[#F2DADA]'}`}>{msg}</div>
        )}

        <div className="bg-white rounded-xl border border-line p-6">
          <h2 className="font-heading font-bold text-lg text-ink mb-1">Contact Information</h2>
          <p className="text-sm text-muted mb-5">These details appear on the website header, footer and contact page.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.key} className={f.textarea ? 'sm:col-span-2' : ''}>
                <label className="input-label">{f.label}</label>
                {f.textarea ? (
                  <textarea className="input-field resize-none" rows={3} value={settings[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
                ) : (
                  <input className="input-field" value={settings[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-line p-6">
          <h2 className="font-heading font-bold text-lg text-ink mb-1">Homepage Content</h2>
          <p className="text-sm text-muted mb-5">Customize key text shown on the home page.</p>
          <div className="space-y-4">
            {homeFields.map((f) => (
              <div key={f.key}>
                <label className="input-label">{f.label}</label>
                {f.textarea ? (
                  <textarea className="input-field resize-none" rows={3} value={settings[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
                ) : (
                  <input className="input-field" value={settings[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder} />
                )}
              </div>
            ))}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          <Save size={16} /> {loading ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
