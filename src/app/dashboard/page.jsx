'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import Sidebar from '@/components/Sidebar';

const STATUS_CONFIG = {
  pending: { label: 'Pending', dot: 'bg-pink-400', badge: 'bg-pink-50 text-pink-600 border-pink-200' },
  diproses: { label: 'Diproses', dot: 'bg-pink-500', badge: 'bg-pink-100 text-pink-700 border-pink-300' },
  selesai: { label: 'Selesai', dot: 'bg-pink-600', badge: 'bg-pink-200 text-pink-800 border-pink-400' },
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

function StatCard({ label, value, sub, iconPath }) {
  return (
    <div className="group bg-white rounded-2xl border border-pink-100 shadow-sm hover:shadow-md hover:border-pink-200 transition-all duration-300 p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-pink-400 uppercase tracking-wider">{label}</span>
        <div className="w-10 h-10 rounded-xl bg-pink-100 group-hover:bg-pink-200 transition-all duration-300 flex items-center justify-center">
          <svg className="w-5 h-5 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d={iconPath} />
          </svg>
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 tracking-tight leading-none">{value}</p>
      <p className="text-xs mt-2 text-pink-400 font-medium">{sub}</p>
    </div>
  );
}

function ProgressRow({ label, pct, color }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <span className="text-xs font-medium text-slate-500 w-16 flex-shrink-0">{label}</span>
      <div className="flex-1 bg-pink-100 rounded-full h-2 overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-pink-500 w-8 text-right">{pct}%</span>
    </div>
  );
}

// Komponen inner yang pakai useSearchParams (wajib dibungkus Suspense)
function DashboardInner() {
  const [laporan, setLaporan] = useState([]);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('semua');
  const [currentView, setCurrentView] = useState('dashboard');
  const [stats, setStats] = useState({ total: 0, pending: 0, proses: 0, selesai: 0 });
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Baca ?view= dari URL untuk set view awal
  useEffect(() => {
    const viewParam = searchParams.get('view');
    if (viewParam === 'laporan' || viewParam === 'dashboard') {
      setCurrentView(viewParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const userData = JSON.parse(stored);
      if (userData.role === 'user') {
        router.replace('/homepage');
        return;
      }
      setUser(userData);
    } else {
      router.push('/login');
    }
    fetchLaporan();
  }, []);

  async function fetchLaporan() {
    try {
      const stored = localStorage.getItem('user');
      const currentUser = stored ? JSON.parse(stored) : null;
      const res = await api.get('/laporan');
      let data = res.data;

      if (currentUser?.role === 'admin' || currentUser?.role === 'super_admin') {
        data = data.filter((l) => l.user_role !== 'admin' && l.user_role !== 'super_admin');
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

  async function handleUpdateStatus(id, newStatus) {
    if (!confirm(`Ubah status laporan menjadi ${newStatus}?`)) return;
    setUpdatingStatus(id);
    try {
      await api.put(`/laporan/${id}/status`, { status: newStatus });
      fetchLaporan();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengupdate status');
    } finally {
      setUpdatingStatus(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Yakin ingin menghapus laporan ini?')) return;
    await api.delete(`/laporan/${id}`);
    fetchLaporan();
  }

  const role = user?.role;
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

  const LaporanList = () => (
    <div className="divide-y divide-pink-50">
      {filtered.map((item) => (
        <div key={item.id} className="flex items-start gap-3 py-4 hover:bg-pink-50/50 rounded-xl px-3 -mx-3 transition-all duration-300 group">
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="text-sm font-semibold text-slate-700 group-hover:text-pink-500 transition-colors duration-300 truncate">{item.judul}</p>
              <StatusBadge status={item.status} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="bg-pink-50 text-pink-500 px-2 py-0.5 rounded-md font-medium text-[11px]">{item.kategori}</span>
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {item.username}
              </span>
              {item.createdAt && (
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {new Date(item.createdAt).toLocaleDateString('id-ID')}
                </span>
              )}
            </div>
            {currentView === 'laporan' && <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{item.deskripsi}</p>}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <Link href={`/laporan/${item.id}`} className="text-[11px] font-semibold text-pink-500 bg-pink-50 border border-pink-200 px-3 py-1.5 rounded-lg hover:bg-pink-100 hover:border-pink-300 transition-all duration-200">
              Detail
            </Link>
            {isStaff && (
              <select
                value={item.status}
                onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                disabled={updatingStatus === item.id}
                className="text-[11px] font-semibold border border-pink-200 rounded-lg px-2 py-1.5 bg-white hover:border-pink-300 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-300"
              >
                <option value="pending">Pending</option>
                <option value="diproses">Diproses</option>
                <option value="selesai">Selesai</option>
              </select>
            )}
            {isSuperAdmin && (
              <button onClick={() => handleDelete(item.id)} className="text-[11px] font-semibold text-pink-600 bg-pink-50 border border-pink-200 px-2.5 py-1.5 rounded-lg hover:bg-pink-100 transition-all duration-200">
                Hapus
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const TabBar = () => (
    <div className="flex gap-1 bg-pink-50/50 p-1 rounded-xl mb-5">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => setActiveTab(t.key)}
          className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${activeTab === t.key ? 'bg-white text-pink-500 shadow-md shadow-pink-100/50' : 'text-slate-500 hover:text-pink-400 hover:bg-white/50'}`}
        >
          {t.label}
          {t.count > 0 && <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] transition-all duration-300 ${activeTab === t.key ? 'bg-pink-100 text-pink-500' : 'bg-pink-50 text-pink-400'}`}>{t.count}</span>}
        </button>
      ))}
    </div>
  );

  const EmptyState = () => (
    <div className="py-20 flex flex-col items-center gap-4">
      <div className="w-20 h-20 bg-pink-100 rounded-2xl flex items-center justify-center">
        <svg className="w-10 h-10 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-pink-400 font-medium">Belum ada laporan</p>
        <p className="text-slate-400 text-sm mt-1">Laporan dari masyarakat akan muncul di sini</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-pink-50 flex">
      <Sidebar user={user} currentView={currentView} setCurrentView={setCurrentView} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-pink-100 px-8 h-16 flex items-center sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-pink-500 rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
              </svg>
            </div>
            <h1 className="text-lg font-bold text-pink-600">{currentView === 'dashboard' ? 'Dashboard Admin' : 'Manajemen Laporan'}</h1>
          </div>
        </header>

        <main className="flex-1 p-8">
          {/* ── View: Dashboard ── */}
          {currentView === 'dashboard' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard label="Total Laporan" value={stats.total} sub="Laporan masyarakat" iconPath="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                <StatCard label="Pending" value={stats.pending} sub="Butuh tindakan" iconPath="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                <StatCard label="Diproses" value={stats.proses} sub="Sedang berjalan" iconPath="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                <StatCard label="Selesai" value={stats.selesai} sub={`${pctSelesai}% terselesaikan`} iconPath="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-shadow duration-300 p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-sm font-bold text-pink-600 uppercase tracking-wider">Daftar Laporan</h2>
                    <div className="w-12 h-0.5 bg-pink-300 rounded-full" />
                  </div>
                  <TabBar />
                  {filtered.length === 0 ? <EmptyState /> : <LaporanList />}
                </div>

                <div className="flex flex-col gap-5">
                  <div className="bg-white rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-shadow duration-300 p-6">
                    <h3 className="text-sm font-bold text-pink-600 uppercase tracking-wider mb-5">Distribusi Status</h3>
                    <ProgressRow label="Pending" pct={pctPending} color="bg-pink-400" />
                    <ProgressRow label="Diproses" pct={pctProses} color="bg-pink-500" />
                    <ProgressRow label="Selesai" pct={pctSelesai} color="bg-pink-600" />

                    <div className="mt-6 pt-4 border-t border-pink-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Tingkat Penyelesaian</span>
                        <span className="font-bold text-pink-500">{pctSelesai}%</span>
                      </div>
                      <div className="mt-2 bg-pink-100 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full rounded-full bg-pink-500 transition-all duration-500" style={{ width: `${pctSelesai}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── View: Semua Laporan ── */}
          {currentView === 'laporan' && (
            <div className="bg-white rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-shadow duration-300 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-sm font-bold text-pink-600 uppercase tracking-wider">Manajemen Laporan</h2>
                <div className="w-12 h-0.5 bg-pink-300 rounded-full" />
              </div>
              <TabBar />
              {filtered.length === 0 ? <EmptyState /> : <LaporanList />}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// Export default dibungkus Suspense karena useSearchParams wajib Suspense di Next.js 13+
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-pink-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-pink-400 border-r-transparent"></div>
            <p className="mt-4 text-pink-400 text-sm font-medium">Memuat dashboard...</p>
          </div>
        </div>
      }
    >
      <DashboardInner />
    </Suspense>
  );
}
