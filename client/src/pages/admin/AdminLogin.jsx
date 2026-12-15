import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, Eye, EyeOff } from 'lucide-react';
import api from '../../api';

export default function AdminLogin() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('s3_admin_token', data.token);
      localStorage.setItem('s3_admin_user', data.username || 'Admin');
      nav('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-light/40 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-primary text-white font-heading font-extrabold text-lg flex items-center justify-center">S3</div>
            <div className="text-left leading-none">
              <div className="font-heading font-extrabold text-2xl text-ink">S3 <span className="text-primary">ACADEMY</span></div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-muted mt-1">Admin Panel</div>
            </div>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-line shadow-[0_10px_40px_rgba(23,23,23,0.05)] p-8">
          <h1 className="font-heading text-2xl font-extrabold text-ink">Admin Login</h1>
          <p className="text-sm text-muted mt-1 mb-6">Sign in to manage the S3 Academy website.</p>

          {error && <div className="mb-4 rounded-md border border-[#F2DADA] bg-[#FFF5F5] px-4 py-3 text-sm text-[#B33A3A]">{error}</div>}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="input-label">Username</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  className="input-field pl-10"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="Enter username"
                  autoComplete="username"
                  required
                />
              </div>
            </div>
            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type={show ? 'text' : 'password'}
                  className="input-field pl-10 pr-10"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-70">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            <Link to="/" className="hover:text-primary">← Back to website</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
