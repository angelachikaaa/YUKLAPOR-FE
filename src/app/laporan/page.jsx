'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';

// ─── Sidebar navigation config ────────────────────────────────────────────────
const NAV_MAIN = [
  { label: 'Dashboard', href: '/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { label: 'Semua Laporan', href: '/laporan', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
];

const NAV_ADMIN = [
  {
    label: 'Statistik',
    href: '/superadmin/laporan',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
];

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending: { label: 'Pending', dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  diproses: { label: 'Diproses', dot: 'bg-blue-400', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  selesai: { label: 'Selesai', dot: 'bg-green-400', badge: 'bg-green-50 text-green-700 border-green-200' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cfg.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, subColor = 'text-green-600', iconPath, iconBg, iconColor }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase">{label}</span>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconBg}`}>
          <svg className={`w-4 h-4 ${iconColor}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
          </svg>
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 tracking-tight leading-none">{value}</p>
      <p className={`text-xs mt-1.5 font-medium ${subColor}`}>{sub}</p>
    </div>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressRow({ label, pct, color }) {
  return (
    <div className="flex items-center gap-3 mb-2.5">
      <span className="text-xs text-slate-400 w-16 flex-shrink-0">{label}</span>
      <div className="flex-1 bg-slate-100 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium text-slate-600 w-8 text-right">{pct}%</span>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ role, user }) {
  const pathname = usePathname();
  const isSuperAdmin = role === 'super_admin';
  const isAdmin = role === 'admin';
  const roleLabel = isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : 'User';
  const isActive = (href) => pathname === href;

  const navItemClass = (href) => `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium transition-colors ${isActive(href) ? 'bg-pink-500 text-white' : 'text-slate-500 hover:bg-pink-50 hover:text-pink-500'}`;

  return (
    <aside className="hidden md:flex w-56 flex-col flex-shrink-0 bg-white border-r border-slate-100 min-h-screen">
      <div className="px-5 py-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-pink-500 rounded-xl flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 leading-none">LaporKu</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Sistem Pelaporan</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-2 mb-2">Menu Utama</p>
        {NAV_MAIN.map((item) => (
          <Link key={item.href} href={item.href} className={navItemClass(item.href)}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
            </svg>
            {item.label}
          </Link>
        ))}

        {isSuperAdmin && (
          <>
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest px-2 mt-5 mb-2">Administrasi</p>
            {NAV_ADMIN.map((item) => (
              <Link key={item.href} href={item.href} className={navItemClass(item.href)}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                </svg>
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className="px-3 py-3 border-t border-slate-100 space-y-1">
        <div className="px-2.5 py-2">
          <p className="text-[13px] font-semibold text-slate-700 truncate">{user?.username || 'Pengguna'}</p>
          <p className="text-[11px] text-slate-400 truncate">{user?.email || roleLabel}</p>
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

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [laporan, setLaporan] = useState([]);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('semua');
  const [stats, setStats] = useState({ total: 0, pending: 0, proses: 0, selesai: 0 });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    fetchLaporan();
  }, []);

  async function fetchLaporan() {
    try {
      const stored = localStorage.getItem('user');
      const currentUser = stored ? JSON.parse(stored) : null;
      const res = await api.get('/laporan');
      let data = res.data;

      if (currentUser?.role === 'user') {
        data = data.filter((l) => l.user_id === currentUser.id);
      }

      setLaporan(data);
      setStats({
        total: data.length,
        pending: data.filter((l) => l.status === 'pending').length,
        proses: data.filter((l) => l.status === 'diproses').length,
        selesai: data.filter((l) => l.status === 'selesai').length,
      });
    } catch {
      alert('Gagal mengambil data laporan');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Yakin ingin menghapus laporan ini?')) return;
    await api.delete(`/laporan/${id}`);
    fetchLaporan();
  }

  const role = user?.role;
  const isUser = role === 'user';
  const isAdmin = role === 'admin';
  const isSuperAdmin = role === 'super_admin';
  const isStaff = isAdmin || isSuperAdmin;

  const filtered = activeTab === 'semua' ? laporan : laporan.filter((l) => l.status === activeTab);

  const pctPending = stats.total ? Math.round((stats.pending / stats.total) * 100) : 0;
  const pctProses = stats.total ? Math.round((stats.proses / stats.total) * 100) : 0;
  const pctSelesai = stats.total ? Math.round((stats.selesai / stats.total) * 100) : 0;

  const TABS = [
    { key: 'semua', label: 'Semua', count: stats.total },
    { key: 'pending', label: 'Pending', count: stats.pending },
    { key: 'diproses', label: 'Diproses', count: stats.proses },
    { key: 'selesai', label: 'Selesai', count: stats.selesai },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role={role} user={user} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-100 px-6 h-14 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-[15px] font-semibold text-slate-800">Dashboard</h1>
          {isUser && (
            <Link href="/laporan/tambah" className="inline-flex items-center gap-1.5 bg-pink-500 hover:bg-pink-600 text-white text-[13px] font-semibold px-4 h-9 rounded-xl transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Buat Laporan
            </Link>
          )}
        </header>

        <main className="flex-1 p-6">
          {isStaff && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
              <StatCard
                label="Total Laporan"
                value={stats.total}
                sub="↑ 8 laporan bulan ini"
                subColor="text-green-600"
                iconPath="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                iconBg="bg-pink-50"
                iconColor="text-pink-500"
              />
              <StatCard label="Pending" value={stats.pending} sub="Butuh tindakan segera" subColor="text-amber-600" iconPath="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-amber-50" iconColor="text-amber-500" />
              <StatCard
                label="Diproses"
                value={stats.proses}
                sub="Sedang berjalan"
                subColor="text-blue-600"
                iconPath="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                iconBg="bg-blue-50"
                iconColor="text-blue-500"
              />
              <StatCard label="Selesai" value={stats.selesai} sub={`${pctSelesai}% tingkat penyelesaian`} subColor="text-green-600" iconPath="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-green-50" iconColor="text-green-500" />
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold text-slate-700">{isStaff ? 'Semua Laporan' : 'Laporan Saya'}</h2>
                {isUser && (
                  <Link href="/laporan/tambah" className="text-xs font-semibold text-pink-500 hover:underline">
                    + Buat Laporan
                  </Link>
                )}
              </div>

              <div className="flex gap-1 bg-slate-50 p-1 rounded-xl mb-4">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === t.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {t.label}
                    {t.count > 0 && <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === t.key ? 'bg-pink-100 text-pink-500' : 'bg-slate-200 text-slate-400'}`}>{t.count}</span>}
                  </button>
                ))}
              </div>

              {filtered.length === 0 ? (
                <div className="py-16 flex flex-col items-center gap-3 text-slate-400">
                  <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm">Tidak ada laporan</p>
                  {isUser && (
                    <Link href="/laporan/tambah" className="text-xs font-semibold text-pink-500 hover:underline">
                      + Buat laporan pertama Anda
                    </Link>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {filtered.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 py-3 hover:bg-slate-50 rounded-xl px-2 -mx-2 transition-colors group">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <p className="text-sm font-semibold text-slate-700 group-hover:text-pink-500 transition-colors truncate">{item.judul}</p>
                          <StatusBadge status={item.status} />
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md font-medium">{item.kategori}</span>
                          {item.tanggal && <span>{item.tanggal}</span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`/laporan/${item.id}`} className="text-[11px] font-semibold text-pink-500 border border-pink-200 px-2.5 py-1 rounded-lg hover:bg-pink-50 transition-colors">
                          Detail
                        </Link>
                        {isStaff && (
                          <Link href={`/laporan/${item.id}/edit`} className="text-[11px] font-semibold text-slate-400 border border-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-50 transition-colors">
                            Edit
                          </Link>
                        )}
                        {isSuperAdmin && (
                          <button onClick={() => handleDelete(item.id)} className="text-[11px] font-semibold text-red-400 border border-red-200 px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors">
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4">
              {isStaff && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-slate-700 mb-4">Distribusi Status</h3>
                  <ProgressRow label="Pending" pct={pctPending} color="bg-amber-400" />
                  <ProgressRow label="Diproses" pct={pctProses} color="bg-blue-400" />
                  <ProgressRow label="Selesai" pct={pctSelesai} color="bg-green-400" />
                </div>
              )}

              {isSuperAdmin && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Akses Cepat</h3>
                  <div className="space-y-2">
                    {[
                      {
                        label: 'Laporan Admin',
                        desc: 'Pantau aktivitas admin',
                        href: '/superadmin/laporan',
                        iconPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
                      },
                    ].map((m) => (
                      <Link key={m.href} href={m.href} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:border-pink-200 hover:bg-pink-50 transition-all group">
                        <div className="w-8 h-8 rounded-lg bg-pink-50 group-hover:bg-pink-100 text-pink-400 flex items-center justify-center transition-colors flex-shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d={m.iconPath} />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-700 group-hover:text-pink-500 transition-colors">{m.label}</p>
                          <p className="text-[11px] text-slate-400">{m.desc}</p>
                        </div>
                        <svg className="w-3.5 h-3.5 text-slate-300 group-hover:text-pink-400 transition-colors" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
