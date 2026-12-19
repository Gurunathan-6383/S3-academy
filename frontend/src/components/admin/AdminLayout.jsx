import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Presentation, MessageSquare, Star, Settings, LogOut, Menu, X, ExternalLink, Image as ImageIcon, Video, Users, Images, Newspaper, Briefcase, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../../api';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/banners', label: 'Banner Management', icon: ImageIcon },
  { to: '/admin/courses', label: 'Course Management', icon: BookOpen },
  { to: '/admin/webinars', label: 'Webinar Management', icon: Video },
  { to: '/admin/webinar-applications', label: 'Webinar Applications', icon: Users },
  { to: '/admin/placements', label: 'Placement Content', icon: Briefcase },
  { to: '/admin/placed-students', label: 'Placed Students', icon: GraduationCap },
  { to: '/admin/gallery', label: 'Gallery Management', icon: Images },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { to: '/admin/blogs', label: 'Blog Management', icon: Newspaper },
  { to: '/admin/enquiries', label: 'Student Enquiries', icon: MessageSquare, key: 'enquiries' },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

export default function AdminLayout({ onSettingsChange }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [newEnquiryCount, setNewEnquiryCount] = useState(0);
  const user = localStorage.getItem('s3_admin_user') || 'Admin';

  useEffect(() => {
    let alive = true;
    const fetchCount = async () => {
      try {
        const { data } = await api.get('/admin/enquiries/unread-count');
        if (alive) setNewEnquiryCount(Number(data.count || 0));
      } catch {}
    };
    fetchCount();
    const t = setInterval(fetchCount, 15000);
    return () => { alive = false; clearInterval(t); };
  }, []);

  const logout = () => {
    localStorage.removeItem('s3_admin_token');
    localStorage.removeItem('s3_admin_user');
    navigate('/admin/login');
  };

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="px-6 py-6 border-b border-line">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary text-white font-heading font-extrabold flex items-center justify-center">S3</div>
          <div className="leading-none">
            <div className="font-heading font-extrabold text-lg text-ink">S3 <span className="text-primary">ACADEMY</span></div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-muted mt-1">Admin Panel</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-primary-light text-primary' : 'text-muted hover:text-ink hover:bg-[#FAFAFA]'
                }`
              }
            >
              <Icon size={18} />
              <span className="flex-1">{item.label}</span>
              {item.key === 'enquiries' && newEnquiryCount > 0 && (
                <span className="ml-auto inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                  {newEnquiryCount > 99 ? '99+' : newEnquiryCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-line space-y-2">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted hover:text-ink hover:bg-[#FAFAFA]">
          <ExternalLink size={18} /> View Website
        </a>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted hover:text-red-600 hover:bg-red-50 transition-colors">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-ink">
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-line px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary text-white font-heading font-extrabold text-sm flex items-center justify-center">S3</div>
          <span className="font-heading font-bold text-ink">Admin Panel</span>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-line text-ink">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-30">
          <div className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} />
          <div className="absolute top-16 left-0 bottom-0 w-72 bg-white border-r border-line overflow-y-auto">
            <Sidebar />
          </div>
        </div>
      )}

      <div className="lg:flex">
        <aside className="hidden lg:block w-72 bg-white border-r border-line min-h-screen sticky top-0 h-screen">
          <Sidebar />
        </aside>

        <div className="flex-1 min-w-0">
          <div className="hidden lg:flex h-16 bg-white border-b border-line px-8 items-center justify-between sticky top-0 z-20">
            <div>
              <p className="text-sm text-muted">Welcome back,</p>
              <p className="font-heading font-bold text-ink -mt-0.5">{user}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary-light text-primary font-heading font-bold text-sm">
                {user.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>

          <main className="p-4 sm:p-6 lg:p-8">
            <Outlet context={{ onSettingsChange }} />
          </main>
        </div>
      </div>
    </div>
  );
}
