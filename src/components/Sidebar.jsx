'use client';

import { usePathname, useRouter } from 'next/navigation';
import { logout } from '@/lib/auth';

const NAV_MAIN = [
  {
    label: 'Dashboard',
    view: 'dashboard',
    icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  },
  {
    label: 'Semua Laporan',
    view: 'laporan',
    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  },
];

const NAV_SUPER_ADMIN = [
  {
    label: 'Kelola User',
    href: '/superadmin/users',
    icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  },
  {
    label: 'Statistik',
    href: '/superadmin/laporan',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
];

export default function Sidebar({ user, currentView, setCurrentView }) {
  const pathname = usePathname();
  const router = useRouter();

  const isSuperAdmin = user?.role === 'super_admin';
  const isDashboardPage = pathname === '/dashboard';

  const isActive = (item) => {
    if (item.view) return isDashboardPage && currentView === item.view;
    if (item.href) return pathname === item.href;
    return false;
  };

  const handleNavClick = (item) => {
    if (item.href) {
      router.push(item.href);
    } else if (item.view) {
      if (typeof setCurrentView === 'function') {
        setCurrentView(item.view);
      }
      if (!isDashboardPage) {
        router.push(`/dashboard?view=${item.view}`);
      }
    }
  };

  const navCls = (active) => `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${active ? 'bg-pink-500 text-white' : 'text-slate-500 hover:bg-pink-50 hover:text-pink-500'}`;

  return (
    <aside className="hidden md:flex w-56 flex-col flex-shrink-0 bg-white border-r border-slate-100 min-h-screen">
      <div className="px-5 py-5 border-b border-slate-100">
        <p className="text-sm font-bold text-slate-800 leading-none">YUKLapor!</p>
        <p className="text-[11px] text-slate-400 mt-0.5">Sistem Pelaporan</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-2 mb-2">Menu Utama</p>

        {NAV_MAIN.map((item) => (
          <div key={item.view} onClick={() => handleNavClick(item)} className={navCls(isActive(item))}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
            </svg>
            {item.label}
          </div>
        ))}

        {isSuperAdmin && (
          <>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-2 mt-5 mb-2">Super Admin</p>
            {NAV_SUPER_ADMIN.map((item) => (
              <div key={item.href} onClick={() => handleNavClick(item)} className={navCls(isActive(item))}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                {item.label}
              </div>
            ))}
          </>
        )}
      </nav>

      <div className="px-3 py-3 border-t border-slate-100 space-y-1">
        <div className="px-2.5 py-2">
          <p className="text-[13px] font-semibold text-slate-700 truncate">{user?.username || 'Pengguna'}</p>
          <p className="text-[11px] text-slate-400 truncate">{user?.email || (isSuperAdmin ? 'Super Admin' : 'Admin')}</p>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-[13px] font-medium text-red-500 hover:bg-red-50 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Logout
        </button>
      </div>
    </aside>
  );
}
