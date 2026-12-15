import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, BookOpen, Presentation, MessageSquare, Star, ArrowRight, Clock } from 'lucide-react';
import api from '../../api';

export default function Dashboard() {
  const [stats, setStats] = useState({ departments: 0, courses: 0, programs: 0, enquiries: 0, testimonials: 0, newEnquiries: 0, enquiryBreakdown: {} });
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const load = () => {
      api.get('/dashboard').then((r) => {
        setStats((s) => ({ ...s, ...(r.data?.stats || {}) }));
        setRecent(r.data?.recentEnquiries || []);
      }).catch(() => {});
    };
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  const b = stats.enquiryBreakdown || {};
  const cards = [
    { label: 'Departments', value: stats.departments, icon: Building2, to: '/admin/departments', color: 'bg-primary-light text-primary' },
    { label: 'Courses', value: stats.courses, icon: BookOpen, to: '/admin/courses', color: 'bg-primary-light text-primary' },
    { label: 'Training Programs', value: stats.programs, icon: Presentation, to: '/admin/programs', color: 'bg-primary-light text-primary' },
    { label: 'Testimonials', value: stats.testimonials, icon: Star, to: '/admin/testimonials', color: 'bg-primary-light text-primary' },
  ];
  const enquiryCards = [
    { label: 'Total Enquiries', value: b.total ?? stats.enquiries ?? 0 },
    { label: 'New Enquiries', value: b.new ?? stats.newEnquiries ?? 0, highlight: true },
    { label: 'Contacted', value: b.contacted ?? 0 },
    { label: 'Interested', value: b.interested ?? 0 },
    { label: 'Joined Students', value: b.joined ?? 0 },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="section-label mb-2">Overview</p>
        <h1 className="font-heading text-3xl font-extrabold text-ink">Dashboard</h1>
        <p className="text-muted mt-2">Manage your academy website content and enquiries.</p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="bg-white rounded-xl border border-line p-5 hover:border-primary/30 hover:shadow-[0_8px_24px_rgba(244,123,32,0.06)] transition-all group">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">{c.label}</p>
                  <p className="font-heading text-3xl font-extrabold text-ink mt-2">{c.value}</p>
                </div>
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${c.color}`}>
                  <Icon size={20} />
                </div>
              </div>
              <div className="mt-4 text-xs font-medium text-primary inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Manage <ArrowRight size={13} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-8 mb-2 flex items-center justify-between gap-4">
        <h2 className="font-heading text-xl font-bold text-ink">Enquiry Summary</h2>
        <Link to="/admin/enquiries" className="text-sm font-medium text-primary hover:text-primary-dark">Manage enquiries</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {enquiryCards.map((c) => (
          <Link key={c.label} to="/admin/enquiries" className={`rounded-xl border p-5 hover:border-primary/30 transition-all ${c.highlight ? 'bg-primary-light border-[#F5DCC7]' : 'bg-white border-line'}`}>
            <p className="text-sm text-muted">{c.label}</p>
            <p className={`font-heading text-3xl font-extrabold mt-2 ${c.highlight ? 'text-primary' : 'text-ink'}`}>{c.value}</p>
          </Link>
        ))}
      </div>

      {stats.newEnquiries > 0 && (
        <div className="mt-6 rounded-xl border border-[#F5E0CC] bg-primary-light px-5 py-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-full bg-primary text-white flex items-center justify-center font-heading font-bold text-sm">{stats.newEnquiries}</span>
            <div>
              <p className="font-semibold text-ink">New enquiries waiting</p>
              <p className="text-sm text-muted">Review and update their status.</p>
            </div>
          </div>
          <Link to="/admin/enquiries" className="btn-primary py-2.5">View Enquiries</Link>
        </div>
      )}

      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-line">
          <div className="px-6 py-4 border-b border-line flex items-center justify-between">
            <h2 className="font-heading font-bold text-ink">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-sm font-medium text-primary hover:text-primary-dark">View all</Link>
          </div>
          <div className="divide-y divide-line">
            {recent.length === 0 ? (
              <p className="px-6 py-10 text-sm text-muted text-center">No enquiries yet.</p>
            ) : recent.map((e) => (
              <div key={e.id} className="px-6 py-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">{e.name}</p>
                  <p className="text-sm text-muted truncate">{e.interested_course || 'Course enquiry'} · {e.mobile}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusBadge status={e.status} />
                  <p className="text-[11px] text-muted mt-1 flex items-center gap-1 justify-end"><Clock size={11} />{formatDate(e.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-line p-6">
          <h2 className="font-heading font-bold text-ink mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <QuickLink to="/admin/courses" label="Add a new course" />
            <QuickLink to="/admin/programs" label="Add a training program" />
            <QuickLink to="/admin/departments" label="Manage departments" />
            <QuickLink to="/admin/testimonials" label="Add a testimonial" />
            <QuickLink to="/admin/settings" label="Update contact details" />
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ to, label }) {
  return (
    <Link to={to} className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-line hover:border-primary/30 hover:bg-primary-light/40 text-sm text-ink transition-colors group">
      <span>{label}</span>
      <ArrowRight size={15} className="text-muted group-hover:text-primary" />
    </Link>
  );
}

export function StatusBadge({ status }) {
  const s = status || 'New';
  const map = {
    'New': 'bg-[#FFF3E8] text-primary border-[#FADFC8]',
    'Contacted': 'bg-[#F0F7FF] text-[#2F6FB3] border-[#D8E8FA]',
    'Interested': 'bg-[#F3F9F1] text-[#4F7A3A] border-[#DCEBD5]',
    'Joined': 'bg-[#EEF9F0] text-[#2E7D4F] border-[#D2ECD8]',
    'Closed': 'bg-[#F5F5F5] text-[#666] border-[#E5E5E5]',
    'new': 'bg-[#FFF3E8] text-primary border-[#FADFC8]',
    'contacted': 'bg-[#F0F7FF] text-[#2F6FB3] border-[#D8E8FA]',
    'closed': 'bg-[#F5F5F5] text-[#666] border-[#E5E5E5]',
  };
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${map[s] || map['New']}`}>{s}</span>;
}

function formatDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return '';
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
