'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldCheck,
  LayoutDashboard,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle,
  BarChart3,
  Users,
  ScrollText,
  Settings,
  Bell,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  ExternalLink,
  User as UserIcon
} from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
  createdAt: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string; role: string; designation?: string } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        } else {
          setUser({
            name: 'Dr. Rajeshwar Sharma',
            email: 'admin@landsure.gov.in',
            role: 'ADMIN',
            designation: 'Chief Revenue Commissioner',
          });
        }
      })
      .catch(() => {
        setUser({
          name: 'Dr. Rajeshwar Sharma',
          email: 'admin@landsure.gov.in',
          role: 'ADMIN',
          designation: 'Chief Revenue Commissioner',
        });
      });

    fetch('/api/notifications')
      .then((res) => res.json())
      .then((data) => {
        if (data.notifications) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount || 0);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const markNotificationsRead = async () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications && unreadCount > 0) {
      await fetch('/api/notifications', { method: 'PATCH' });
      setUnreadCount(0);
    }
  };

  const navItems = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'VERIFICATION_OFFICER', 'DATA_ENTRY_OPERATOR'] },
    { label: 'Document Ingestion', href: '/dashboard/upload', icon: UploadCloud, roles: ['ADMIN', 'DATA_ENTRY_OPERATOR'] },
    { label: 'Cadastral Repository', href: '/dashboard/records', icon: FileSpreadsheet, roles: ['ADMIN', 'VERIFICATION_OFFICER', 'DATA_ENTRY_OPERATOR'] },
    { label: 'Verification Center', href: '/dashboard/verification', icon: CheckCircle, roles: ['ADMIN', 'VERIFICATION_OFFICER'] },
    { label: 'Revenue Analytics', href: '/dashboard/analytics', icon: BarChart3, roles: ['ADMIN', 'VERIFICATION_OFFICER'] },
    { label: 'Officer Directory', href: '/dashboard/users', icon: Users, roles: ['ADMIN'] },
    { label: 'Audit Trail', href: '/dashboard/audit', icon: ScrollText, roles: ['ADMIN', 'VERIFICATION_OFFICER'] },
    { label: 'System Settings', href: '/dashboard/settings', icon: Settings, roles: ['ADMIN', 'VERIFICATION_OFFICER', 'DATA_ENTRY_OPERATOR'] },
  ];

  const currentRole = user?.role || 'ADMIN';
  const visibleNav = navItems.filter((item) => item.roles.includes(currentRole));

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row selection:bg-emerald-100 selection:text-emerald-900">
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-68'
        } bg-white border-r border-slate-200/90 shrink-0 flex flex-col transition-all duration-300 z-30 sticky top-0 h-screen`}
      >
        {/* Brand Header */}
        <div className="h-18 flex items-center justify-between px-5 border-b border-slate-100">
          <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
            <div className="h-9.5 w-9.5 rounded-xl bg-emerald-700 flex items-center justify-center text-white shrink-0 shadow-sm shadow-emerald-700/20">
              <ShieldCheck className="h-5.5 w-5.5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="font-extrabold text-[15px] tracking-tight text-slate-900 flex items-center gap-1">
                  LandSure <span className="text-emerald-700 font-black">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider -mt-0.5">
                  Revenue Intelligence
                </span>
              </div>
            )}
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="p-3.5 space-y-1.5 flex-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-900 shadow-2xs border border-emerald-200/80 font-bold'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-emerald-700' : 'text-slate-400'}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Card */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50/70">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 truncate">
              <div className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs shrink-0 border border-emerald-200/60">
                {user?.name ? user.name.charAt(0) : 'A'}
              </div>
              {!collapsed && (
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate leading-snug">{user?.name || 'Administrator'}</p>
                  <p className="text-[10px] text-slate-500 truncate font-semibold">
                    {user?.role === 'ADMIN'
                      ? 'Chief Administrator'
                      : user?.role === 'VERIFICATION_OFFICER'
                      ? 'Verification Officer'
                      : 'Data Entry Operator'}
                  </p>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Navbar */}
        <header className="h-18 bg-white border-b border-slate-200/80 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-20">
          {/* Global Search Bar */}
          <div className="relative w-80 sm:w-96">
            <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search Khata, Khasra, Owner, or Village..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  router.push(`/dashboard/records?search=${encodeURIComponent(val)}`);
                }
              }}
              className="w-full pl-10 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600 transition"
            />
          </div>

          <div className="flex items-center gap-3.5">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={markNotificationsRead}
                className="p-2.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 relative transition"
                title="Notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-84 bg-white rounded-2xl border border-slate-200 shadow-xl py-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <span className="text-[10px] text-slate-400 font-semibold">{notifications.length} alerts</span>
                  </div>

                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">No new alerts</div>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="p-3 hover:bg-slate-50 transition">
                          <p className="text-xs font-bold text-slate-800">{n.title}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Badge */}
            <div className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 mr-2"></span>
              {user?.role?.replace('_', ' ') || 'ADMIN'}
            </div>
          </div>
        </header>

        {/* Main Body */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
