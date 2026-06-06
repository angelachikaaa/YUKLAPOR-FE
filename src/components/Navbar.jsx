'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';

export default function Navbar() {
  const [role, setRole] = useState(null);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const storedRole = localStorage.getItem('role');
    setRole(storedRole);

    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isUser = role === 'user';
  const isAdmin = role === 'admin';
  const isSuperAdmin = role === 'super_admin';

  const roleLabel = isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : 'User';

  const isActive = (href) => pathname === href;

  const navLink = (href, label) => (
    <Link
      key={href}
      href={href}
      onClick={() => setMenuOpen(false)}
      className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors
        ${isActive(href) ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'}`}
    >
      {label}
    </Link>
  );

  const brandLink = isUser ? '/homepage' : '/dashboard';

  const userLinks = (
    <>
      {navLink('/homepage', 'Home')}
      {navLink('/laporan/tambah', 'Tambah Laporan')}
    </>
  );

  const adminLinks = (
    <>
      {navLink('/dashboard', 'Dashboard')}
      {navLink('/admin', 'Admin Panel')}
    </>
  );

  const superAdminLinks = (
    <>
      {navLink('/dashboard', 'Dashboard')}
      {navLink('/admin', 'Admin Panel')}
      {navLink('/superadmin', 'SuperAdmin')}
      {navLink('/superadmin/users', 'Kelola User')}
    </>
  );

  const desktopLinks = isUser ? userLinks : isAdmin ? adminLinks : isSuperAdmin ? superAdminLinks : null;

  return (
    <nav className="bg-pink-500 shadow-md shadow-pink-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href={brandLink} className="flex items-center shrink-0">
          <span className="text-white font-bold text-base tracking-tight">YUKLapor!</span>
        </Link>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1 flex-1 justify-center">{desktopLinks}</div>

        {/* User info + dropdown */}
        <div className="hidden md:flex items-center shrink-0" ref={dropdownRef}>
          <div className="relative">
            <button onClick={() => setDropdownOpen((v) => !v)} className="flex items-center gap-2 pl-2.5 pr-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 transition-colors">
              <div className="text-left">
                <p className="text-white text-xs font-semibold leading-tight">{user?.username || 'Pengguna'}</p>
                <p className="text-white/60 text-[10px] leading-tight">{roleLabel}</p>
              </div>

              <svg className={`w-3.5 h-3.5 text-white/70 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl shadow-pink-100 border border-pink-100 py-1.5 z-50">
                {/* User info */}
                <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                  <p className="text-xs font-semibold text-slate-700 truncate">{user?.username || '-'}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email || '-'}</p>
                  <span
                    className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full
                    ${isSuperAdmin ? 'bg-violet-50 text-violet-500' : isAdmin ? 'bg-blue-50 text-blue-500' : 'bg-pink-50 text-pink-500'}`}
                  >
                    {roleLabel}
                  </span>
                </div>

                {/* Role-specific quick links */}
                {isUser && (
                  <>
                    <DropdownLink href="/homepage" icon="grid" label="Home" close={() => setDropdownOpen(false)} />
                    <DropdownLink href="/laporan/tambah" icon="plus" label="Tambah Laporan" close={() => setDropdownOpen(false)} />
                  </>
                )}

                {isAdmin && (
                  <>
                    <DropdownLink href="/dashboard" icon="grid" label="Dashboard" close={() => setDropdownOpen(false)} />
                    <DropdownLink href="/admin" icon="shield" label="Admin Panel" close={() => setDropdownOpen(false)} />
                  </>
                )}

                {isSuperAdmin && (
                  <>
                    <DropdownLink href="/dashboard" icon="grid" label="Dashboard" close={() => setDropdownOpen(false)} />
                    <DropdownLink href="/admin" icon="shield" label="Admin Panel" close={() => setDropdownOpen(false)} />
                    <DropdownLink href="/superadmin" icon="star" label="SuperAdmin" close={() => setDropdownOpen(false)} />
                    <DropdownLink href="/superadmin/users" icon="users" label="Kelola User" close={() => setDropdownOpen(false)} />
                  </>
                )}

                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <IconLogout />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden text-white p-1.5 rounded-lg hover:bg-white/15 transition-colors" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle menu">
          {menuOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/20 bg-white/10 backdrop-blur-sm px-4 py-3 flex flex-col gap-1">
          <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-1 px-1">{roleLabel}</p>

          {isUser && (
            <>
              {navLink('/homepage', 'Homepage')}
              {navLink('/laporan/tambah', 'Tambah Laporan')}
            </>
          )}

          {isAdmin && (
            <>
              {navLink('/dashboard', 'Dashboard')}
              {navLink('/admin', 'Admin Panel')}
            </>
          )}

          {isSuperAdmin && (
            <>
              {navLink('/dashboard', 'Dashboard')}
              {navLink('/admin', 'Admin Panel')}
              {navLink('/superadmin', 'SuperAdmin')}
              {navLink('/superadmin/users', 'Kelola User')}
            </>
          )}

          <div className="mt-2 pt-2 border-t border-white/20 flex items-center justify-between">
            <div>
              <p className="text-white text-xs font-semibold">{user?.username || 'Pengguna'}</p>
              <p className="text-white/60 text-[11px]">{user?.email || '-'}</p>
            </div>

            <button onClick={logout} className="flex items-center gap-1.5 text-xs font-semibold text-white bg-red-500/80 hover:bg-red-500 px-3 py-1.5 rounded-lg transition-colors">
              <IconLogout />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

// ── Helpers ───────────────────────────────────────────────────

function DropdownLink({ href, icon, label, close }) {
  return (
    <Link href={href} onClick={close} className="flex items-center gap-2 px-3 py-2 text-xs text-slate-600 hover:bg-pink-50 hover:text-pink-600 transition-colors">
      <DropdownIcon name={icon} />
      {label}
    </Link>
  );
}

function DropdownIcon({ name }) {
  const cls = 'w-3.5 h-3.5';

  if (name === 'grid')
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );

  if (name === 'plus')
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    );

  if (name === 'shield')
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    );

  if (name === 'star')
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
        />
      </svg>
    );

  if (name === 'users')
    return (
      <svg className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    );

  return null;
}

function IconLogout() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}
