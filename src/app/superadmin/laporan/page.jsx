'use client';

import Sidebar from '@/components/Sidebar';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];

const STATUS_CONFIG = {
  pending: { label: 'Pending', dot: 'bg-pink-400', bar: 'bg-pink-400', badge: 'bg-pink-50 text-pink-600 border-pink-200' },
  diproses: { label: 'Diproses', dot: 'bg-pink-500', bar: 'bg-pink-500', badge: 'bg-pink-100 text-pink-700 border-pink-300' },
  selesai: { label: 'Selesai', dot: 'bg-pink-600', bar: 'bg-pink-600', badge: 'bg-pink-200 text-pink-800 border-pink-400' },
  proses: { label: 'Diproses', dot: 'bg-pink-500', bar: 'bg-pink-500', badge: 'bg-pink-100 text-pink-700 border-pink-300' },
};

function normalizeStatus(s) {
  if (!s) return 'pending';
  const lower = s.toLowerCase();
  if (lower === 'proses' || lower === 'diproses') return 'diproses';
  if (lower === 'selesai' || lower === 'done') return 'selesai';
  return 'pending';
}

function getDate(item) {
  const raw = item.createdAt ?? item.created_at ?? item.tanggal ?? item.date;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, subColor = 'text-pink-500', iconPath, iconBg, iconColor }) {
  return (
    <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-4 hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-pink-400 tracking-wide uppercase">{label}</span>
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

// ─── Donut Chart ──────────────────────────────────────────────────────────────
function DonutChart({ pending, diproses, selesai }) {
  const total = pending + diproses + selesai || 1;
  const data = [
    { value: selesai, color: '#f472b6', label: 'Selesai' },
    { value: diproses, color: '#ec4899', label: 'Diproses' },
    { value: pending, color: '#fbcfe8', label: 'Pending' },
  ];
  const r = 54,
    cx = 70,
    cy = 70;
  const circumference = 2 * Math.PI * r;
  let offset = 0;
  const slices = data.map((d) => {
    const dash = (d.value / total) * circumference;
    const slice = { ...d, dashOffset: circumference - offset, dashArray: `${dash} ${circumference - dash}` };
    offset += dash;
    return slice;
  });

  return (
    <div className="flex items-center justify-center gap-8">
      <div className="relative">
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fce7f3" strokeWidth="18" />
          {slices.map((s, i) =>
            s.value > 0 ? (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth="18"
                strokeDasharray={s.dashArray}
                strokeDashoffset={s.dashOffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.6s ease', transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
            ) : null,
          )}
          <text x={cx} y={cy - 6} textAnchor="middle" fill="#1e293b" fontSize="20" fontWeight="700">
            {pending + diproses + selesai}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" fill="#f472b6" fontSize="9" fontWeight="600">
            LAPORAN
          </text>
        </svg>
      </div>
      <div className="space-y-2.5">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-xs text-slate-500 w-14">{d.label}</span>
            <span className="text-sm font-bold text-slate-700">{d.value}</span>
            <span className="text-[11px] text-pink-400">({Math.round((d.value / (pending + diproses + selesai || 1)) * 100)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────
function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.total), 1);
  const [hovered, setHovered] = useState(null);
  const yTicks = [max, Math.ceil(max / 2), 0];

  return (
    <div className="flex gap-2">
      <div className="flex flex-col justify-between pb-6 flex-shrink-0">
        {yTicks.map((tick, i) => (
          <span key={i} className="text-[10px] text-pink-200 leading-none">
            {tick}
          </span>
        ))}
      </div>

      <div className="flex-1 flex flex-col">
        <div className="relative flex-1" style={{ minHeight: '120px' }}>
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {yTicks.map((_, i) => (
              <div key={i} className="w-full border-t border-dashed border-pink-100" />
            ))}
          </div>

          <div className="absolute inset-0 flex items-end gap-1 pb-0">
            {data.map((d, i) => {
              const pct = max > 0 ? (d.total / max) * 100 : 0;
              const isHovered = hovered === i;
              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end h-full relative cursor-default" onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
                  {isHovered && (
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-pink-600 text-white text-[10px] font-semibold px-2 py-1 rounded-lg whitespace-nowrap z-20 shadow-lg">
                      {d.total} laporan
                      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-pink-600" />
                    </div>
                  )}
                  {d.total === 0 ? (
                    <div className="w-full h-[3px] rounded bg-pink-100" />
                  ) : (
                    <div className={`w-full rounded-t-md transition-all duration-300 ${isHovered ? 'bg-pink-600' : 'bg-pink-400'}`} style={{ height: `${pct}%`, minHeight: '6px' }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-1 mt-2">
          {data.map((d, i) => (
            <div key={i} className="flex-1 flex justify-center">
              <span className="text-[10px] text-pink-400 font-medium">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Category Bar ─────────────────────────────────────────────────────────────
function CategoryBar({ label, count, total, color }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="text-xs text-slate-500 w-28 flex-shrink-0 truncate">{label}</span>
      <div className="flex-1 bg-pink-100 rounded-full h-2 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-semibold text-slate-700 w-5 text-right">{count}</span>
      <span className="text-[11px] text-pink-400 w-8 text-right">{pct}%</span>
    </div>
  );
}

const CATEGORY_COLORS = ['bg-pink-400', 'bg-pink-500', 'bg-pink-600', 'bg-pink-300', 'bg-pink-200', 'bg-pink-400', 'bg-pink-500'];

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function StatistikPage() {
  const [laporan, setLaporan] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('12');
  const router = useRouter();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await api.get('/laporan', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const normalized = res.data.map((l) => ({
        ...l,
        status: normalizeStatus(l.status),
        _date: getDate(l),
      }));
      const filtered = normalized.filter((l) => l.user_role !== 'admin' && l.user_role !== 'super_admin');
      setLaporan(filtered);
    } catch (error) {
      console.error('Gagal mengambil data laporan:', error);
      alert('Gagal mengambil data laporan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      const userData = JSON.parse(stored);
      if (userData.role !== 'super_admin') {
        router.push('/dashboard');
        return;
      }
      setUser(userData);
      fetchData();
    } else {
      router.push('/login');
    }
  }, [router, fetchData]);

  const total = laporan.length;
  const pending = laporan.filter((l) => l.status === 'pending').length;
  const diproses = laporan.filter((l) => l.status === 'diproses').length;
  const selesai = laporan.filter((l) => l.status === 'selesai').length;
  const pctSelesai = total ? Math.round((selesai / total) * 100) : 0;

  const now = new Date();
  const monthCount = parseInt(range, 10);

  const monthlyData = Array.from({ length: monthCount }, (_, i) => {
    const targetDate = new Date(now.getFullYear(), now.getMonth() - (monthCount - 1 - i), 1);
    const yr = targetDate.getFullYear();
    const mo = targetDate.getMonth();
    const count = laporan.filter((l) => l._date && l._date.getFullYear() === yr && l._date.getMonth() === mo).length;
    return { label: MONTHS_ID[mo], total: count, yr, mo };
  });

  const thisMonthTotal = monthlyData[monthlyData.length - 1]?.total ?? 0;
  const lastMonthTotal = monthlyData[monthlyData.length - 2]?.total ?? 0;
  const monthDiff = thisMonthTotal - lastMonthTotal;
  const monthDiffLabel = monthDiff > 0 ? `+${monthDiff} dari bulan lalu` : monthDiff < 0 ? `${monthDiff} dari bulan lalu` : 'Sama dengan bulan lalu';
  const monthDiffColor = monthDiff > 0 ? 'text-pink-600' : monthDiff < 0 ? 'text-pink-400' : 'text-pink-300';

  const todayCount = laporan.filter((l) => l._date && l._date.toDateString() === now.toDateString()).length;
  const thirtyDaysAgo = new Date(now - 30 * 24 * 3600 * 1000);
  const last30 = laporan.filter((l) => l._date && l._date >= thirtyDaysAgo).length;

  const kategoriBucket = laporan.reduce((acc, l) => {
    const k = l.kategori || 'Lainnya';
    acc[k] = (acc[k] || 0) + 1;
    return acc;
  }, {});
  const kategoriList = Object.entries(kategoriBucket)
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }));

  const recent = [...laporan].sort((a, b) => (b._date ?? 0) - (a._date ?? 0)).slice(0, 5);

  return (
    <div className="min-h-screen bg-pink-50 flex">
      <Sidebar user={user} currentView="statistik" setCurrentView={() => {}} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-pink-100 px-6 h-14 flex items-center justify-between sticky top-0 z-10">
          <h1 className="text-[15px] font-semibold text-pink-600">Statistik Laporan</h1>
          <button onClick={fetchData} className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-pink-500 border border-pink-200 px-3 h-8 rounded-xl hover:border-pink-300 hover:bg-pink-50 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </header>

        <main className="flex-1 p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-32">
              <div className="text-center">
                <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-pink-400 border-r-transparent"></div>
                <p className="mt-4 text-pink-400 text-sm font-medium">Memuat data...</p>
              </div>
            </div>
          ) : (
            <>
              {/* ── Stat Cards ── */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard
                  label="Total Laporan"
                  value={total}
                  sub="Seluruh laporan masuk"
                  subColor="text-pink-500"
                  iconPath="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  iconBg="bg-pink-100"
                  iconColor="text-pink-500"
                />
                <StatCard label="Pending" value={pending} sub="Belum ditangani" subColor="text-pink-500" iconPath="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-pink-100" iconColor="text-pink-500" />
                <StatCard
                  label="Diproses"
                  value={diproses}
                  sub="Sedang berjalan"
                  subColor="text-pink-600"
                  iconPath="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  iconBg="bg-pink-100"
                  iconColor="text-pink-600"
                />
                <StatCard label="Selesai" value={selesai} sub={`${pctSelesai}% tingkat penyelesaian`} subColor="text-pink-700" iconPath="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" iconBg="bg-pink-100" iconColor="text-pink-700" />
              </div>

              {/* ── Row 2: Donut + Tren Bulanan ── */}
              <div className="grid lg:grid-cols-3 gap-5">
                {/* Donut */}
                <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-5 hover:shadow-md transition-all duration-300">
                  <h3 className="text-sm font-semibold text-pink-600 mb-5">Distribusi Status</h3>
                  <DonutChart pending={pending} diproses={diproses} selesai={selesai} />
                  <div className="mt-5 pt-4 border-t border-pink-100">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-500">Tingkat Penyelesaian</span>
                      <span className="text-xs font-bold text-pink-600">{pctSelesai}%</span>
                    </div>
                    <div className="w-full bg-pink-100 rounded-full h-2 overflow-hidden">
                      <div className="h-full bg-pink-500 rounded-full transition-all duration-700" style={{ width: `${pctSelesai}%` }} />
                    </div>
                  </div>
                </div>

                {/* Tren Bulanan */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-pink-100 shadow-sm p-5 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-semibold text-pink-600">Tren Laporan Masuk</h3>
                    <select
                      value={range}
                      onChange={(e) => setRange(e.target.value)}
                      className="text-[11px] font-semibold border border-pink-200 rounded-lg px-2 py-1 bg-white hover:border-pink-300 transition-colors outline-none text-pink-500"
                    >
                      <option value="6">6 Bulan</option>
                      <option value="12">12 Bulan</option>
                    </select>
                  </div>

                  <p className={`text-[11px] font-semibold mb-4 ${monthDiffColor}`}>
                    Bulan ini: {thisMonthTotal} laporan &nbsp;·&nbsp; {monthDiffLabel}
                  </p>

                  <BarChart data={monthlyData} />

                  <div className="mt-4 pt-4 border-t border-pink-100 grid grid-cols-2 gap-3 text-center">
                    <div>
                      <p className="text-lg font-bold text-pink-600">{todayCount}</p>
                      <p className="text-[11px] text-pink-400">Hari ini</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-pink-600">{last30}</p>
                      <p className="text-[11px] text-pink-400">30 hari terakhir</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Row 3: Kategori + Laporan Terbaru ── */}
              <div className="grid lg:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-5 hover:shadow-md transition-all duration-300">
                  <h3 className="text-sm font-semibold text-pink-600 mb-4">Distribusi per Kategori</h3>
                  {kategoriList.length === 0 ? (
                    <p className="text-sm text-pink-400 py-8 text-center">Belum ada data kategori</p>
                  ) : (
                    <div className="divide-y divide-pink-50">
                      {kategoriList.map((k, i) => (
                        <CategoryBar key={k.label} label={k.label} count={k.count} total={total} color={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-pink-100 shadow-sm p-5 hover:shadow-md transition-all duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-pink-600">Laporan Terbaru</h3>
                    <Link href="/dashboard" className="text-xs font-semibold text-pink-500 hover:text-pink-600 transition-colors">
                      Lihat Semua →
                    </Link>
                  </div>
                  {recent.length === 0 ? (
                    <p className="text-sm text-pink-400 py-8 text-center">Belum ada laporan</p>
                  ) : (
                    <div className="space-y-3">
                      {recent.map((item) => {
                        const cfg = STATUS_CONFIG[item.status] ?? STATUS_CONFIG.pending;
                        return (
                          <Link key={item.id} href={`/laporan/${item.id}`} className="flex items-start gap-3 group">
                            <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-semibold text-slate-700 group-hover:text-pink-500 transition-colors truncate">{item.judul}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[11px] text-pink-400 bg-pink-50 px-1.5 py-0.5 rounded">{item.kategori}</span>
                                {item.username && <span className="text-[11px] text-pink-300">{item.username}</span>}
                              </div>
                            </div>
                            <div className="flex flex-col items-end flex-shrink-0 gap-1">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${cfg.badge}`}>{cfg.label}</span>
                              {item._date && <span className="text-[11px] text-pink-400">{item._date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</span>}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
