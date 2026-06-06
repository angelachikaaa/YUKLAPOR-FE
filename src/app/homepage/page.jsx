'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import api from '@/lib/api';
import { kategoriList } from '@/lib/kategori';

// ─── Status timeline config ───────────────────────────────────────────────────
const STATUS_STEPS = [
  {
    key: 'pending',
    label: 'Laporan Dikirim',
    desc: 'Laporan Anda telah berhasil diterima sistem',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    key: 'diproses',
    label: 'Sedang Diproses',
    desc: 'Admin sedang meninjau dan menangani laporan Anda',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    ),
  },
  {
    key: 'selesai',
    label: 'Selesai',
    desc: 'Laporan Anda telah berhasil ditangani',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

function getStepIndex(status) {
  if (status === 'pending') return 0;
  if (status === 'diproses') return 1;
  if (status === 'selesai') return 2;
  return 0;
}

function LaporanTracking({ laporan, onCancel, onRefresh }) {
  const [expanded, setExpanded] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  if (!laporan.length)
    return (
      <div className="text-center py-12">
        <div className="w-20 h-20 bg-pink-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-pink-400">Belum ada laporan</p>
        <Link href="/laporan/tambah" className="inline-flex items-center gap-1 text-xs text-pink-500 font-semibold hover:text-pink-600 mt-2 transition-colors">
          + Buat laporan pertama
          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    );

  const handleCancel = async (id) => {
    if (!confirm('Yakin ingin membatalkan laporan ini? Laporan yang sudah dibatalkan akan dihapus dan tidak dapat dikembalikan.')) return;
    setCancelling(id);
    try {
      await api.delete(`/laporan/${id}`);
      alert('Laporan berhasil dibatalkan');
      if (onCancel) onCancel();
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Gagal membatalkan laporan');
    } finally {
      setCancelling(null);
    }
  };

  return (
    <div className="space-y-4">
      {laporan.map((lap) => {
        const stepIndex = getStepIndex(lap.status);
        const isOpen = expanded === lap.id;
        const canCancel = lap.status === 'pending';

        return (
          <div key={lap.id} className={`group border rounded-2xl overflow-hidden bg-white transition-all duration-300 ${isOpen ? 'border-pink-300 shadow-md shadow-pink-100/50' : 'border-pink-100 hover:border-pink-200 hover:shadow-sm'}`}>
            {/* Header row */}
            <button onClick={() => setExpanded(isOpen ? null : lap.id)} className="w-full flex items-center justify-between px-5 py-4 text-left cursor-pointer hover:bg-pink-50/30 transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                {/* Animated Status dot */}
                <div className="relative">
                  <div className={`w-3 h-3 rounded-full ${lap.status === 'selesai' ? 'bg-green-400' : lap.status === 'diproses' ? 'bg-blue-400' : 'bg-amber-400'}`} />
                  {(lap.status === 'pending' || lap.status === 'diproses') && <span className="absolute inset-0 rounded-full bg-inherit animate-ping opacity-75" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-pink-800 truncate group-hover:text-pink-600 transition-colors">{lap.judul}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-pink-400 bg-pink-50 px-2 py-0.5 rounded-full">{lap.kategori || 'Tanpa Kategori'}</span>
                    <span className="text-[10px] text-pink-300">•</span>
                    <span className="text-[10px] text-pink-400">{new Date(lap.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 ml-3">
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                    lap.status === 'selesai' ? 'bg-green-50 text-green-600 border-green-200' : lap.status === 'diproses' ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-amber-50 text-amber-600 border-amber-200'
                  }`}
                >
                  {lap.status === 'pending' ? 'Menunggu' : lap.status === 'diproses' ? 'Diproses' : 'Selesai'}
                </span>
                <svg className={`w-4 h-4 text-pink-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </button>

            {/* Timeline expand */}
            {isOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-pink-100 bg-pink-50/20 animate-fadeIn">
                {/* Progress bar with steps */}
                <div className="relative my-5">
                  <div className="flex items-center justify-between mb-2 px-1">
                    {STATUS_STEPS.map((step, i) => (
                      <div key={step.key} className="flex flex-col items-center flex-1">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                            i <= stepIndex ? (i === stepIndex ? 'bg-pink-500 text-white ring-4 ring-pink-200' : 'bg-pink-400 text-white') : 'bg-pink-100 text-pink-300'
                          }`}
                        >
                          {i < stepIndex ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            step.icon
                          )}
                        </div>
                        <div className="h-1.5 w-full bg-pink-100 rounded-full mt-2 overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${i <= stepIndex ? 'bg-pink-400' : 'bg-transparent'}`} style={{ width: i < stepIndex ? '100%' : i === stepIndex ? '50%' : '0%' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between mt-4">
                    {STATUS_STEPS.map((step, i) => (
                      <div key={step.key} className="flex-1 text-center">
                        <p className={`text-[11px] font-semibold ${i <= stepIndex ? 'text-pink-600' : 'text-pink-300'}`}>{step.label.split(' ')[0]}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Steps description */}
                <div className="space-y-3 mt-4">
                  {STATUS_STEPS.map((step, i) => {
                    const isDone = i < stepIndex;
                    const isCurrent = i === stepIndex;

                    if (i > stepIndex && stepIndex !== 2) return null;

                    return (
                      <div key={step.key} className={`flex items-start gap-3 p-3 rounded-xl transition-all ${isCurrent ? 'bg-pink-50 border border-pink-100' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isDone ? 'bg-green-100 text-green-500' : isCurrent ? 'bg-pink-500 text-white' : 'bg-pink-100 text-pink-300'}`}>
                          {isDone ? (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          ) : (
                            step.icon
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm font-semibold ${isDone ? 'text-green-600' : isCurrent ? 'text-pink-700' : 'text-pink-300'}`}>
                            {step.label}
                            {isCurrent && <span className="ml-2 text-[10px] font-bold bg-pink-100 text-pink-500 px-2 py-0.5 rounded-full">Saat ini</span>}
                          </p>
                          <p className={`text-xs mt-0.5 ${isCurrent ? 'text-pink-400' : 'text-pink-300'}`}>{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Action buttons */}
                <div className="mt-5 flex gap-3">
                  {canCancel && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleCancel(lap.id);
                      }}
                      disabled={cancelling === lap.id}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 text-red-500 text-sm font-semibold hover:bg-red-50 hover:border-red-300 transition-all duration-200 disabled:opacity-50"
                    >
                      {cancelling === lap.id ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                          </svg>
                          Membatalkan...
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Batalkan Laporan
                        </>
                      )}
                    </button>
                  )}
                  <Link
                    href={`/laporan/${lap.id}`}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pink-500 text-white text-sm font-semibold hover:bg-pink-600 transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
                  >
                    Lihat Detail
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total: 0, proses: 0, selesai: 0 });
  const [myLaporan, setMyLaporan] = useState([]);
  const [laporanList, setLaporanList] = useState([]);
  const [loadingLaporan, setLoadingLaporan] = useState(true);
  const [selectedKategori, setSelectedKategori] = useState('Semua');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    fetchLaporan();
  }, []);

  async function fetchLaporan() {
    try {
      setLoadingLaporan(true);
      const res = await api.get('/laporan');
      setLaporanList(res.data);

      const stored = localStorage.getItem('user');
      if (stored) {
        const currentUser = JSON.parse(stored);
        const laporanUser = res.data.filter((l) => l.user_id === currentUser.id);
        setMyLaporan(laporanUser);
        setStats({
          total: laporanUser.length,
          proses: laporanUser.filter((l) => l.status === 'diproses').length,
          selesai: laporanUser.filter((l) => l.status === 'selesai').length,
        });
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingLaporan(false);
    }
  }

  const steps = [
    {
      num: '01',
      title: 'Buat Laporan',
      desc: 'Isi formulir laporan dengan lengkap — judul, kategori, dan deskripsi kejadian.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
    },
    {
      num: '02',
      title: 'Laporan Diproses',
      desc: 'Tim admin akan meninjau dan memproses laporan Anda secepatnya.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      num: '03',
      title: 'Pantau Status',
      desc: 'Lacak perkembangan laporan Anda secara real-time di dashboard.',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
      ),
    },
  ];

  const features = [
    {
      title: 'Mudah Digunakan',
      desc: 'Antarmuka yang sederhana dan intuitif untuk semua kalangan pengguna.',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: 'Aman & Terpercaya',
      desc: 'Data laporan Anda dijaga dengan keamanan tingkat tinggi.',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
    },
    {
      title: 'Notifikasi Real-time',
      desc: 'Dapatkan update status laporan langsung ke akun Anda.',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
      ),
    },
    {
      title: 'Lacak Progres',
      desc: 'Pantau setiap tahapan proses laporan secara transparan.',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
    },
  ];

  function badgeStatus(status) {
    if (status === 'pending') return 'bg-amber-50 text-amber-600 border-amber-200';
    if (status === 'diproses') return 'bg-blue-50 text-blue-600 border-blue-200';
    if (status === 'selesai') return 'bg-green-50 text-green-600 border-green-200';
    return 'bg-gray-100 text-gray-500 border-gray-200';
  }

  const filteredLaporan = selectedKategori === 'Semua' ? laporanList : laporanList.filter((lap) => lap.kategori?.toLowerCase() === selectedKategori.toLowerCase());

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-pink-50/50">
      <Navbar />

      {/* ── Hero Section with Animation ── */}
      <section className="relative overflow-hidden">
        <div className="absolute top-20 right-10 w-72 h-72 bg-pink-200 rounded-full opacity-20 blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-pink-100 rounded-full opacity-20 blur-3xl" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28 flex flex-col md:flex-row items-center gap-12 relative z-10">
          <div className="flex-1 text-center md:text-left animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-pink-100 border border-pink-200 rounded-full px-4 py-1.5 mb-6 shadow-sm">
              <span className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" />
              <span className="text-[11px] font-semibold text-pink-600 uppercase tracking-wider">Sistem Pelaporan Digital</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 leading-tight mb-5">
              Halo,{' '}
              <span className="text-pink-500 relative inline-block">
                {user?.username || 'User'}
                <svg className="absolute -bottom-2 left-0 w-full h-2" viewBox="0 0 200 6" preserveAspectRatio="none">
                  <path d="M0 3 Q 50 0, 100 3 T 200 3" fill="none" stroke="#f472b6" strokeWidth="2" />
                </svg>
              </span>
              <br />
              <span className="text-pink-500">Laporkan masalah sekarang</span>
            </h1>

            <p className="text-slate-500 text-base md:text-lg mb-8 max-w-md mx-auto md:mx-0 leading-relaxed">Platform pelaporan yang mudah, cepat, dan transparan. Pantau proses laporan secara real-time.</p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link
                href="/laporan/tambah"
                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 text-white font-bold text-sm px-7 py-3.5 rounded-xl shadow-lg shadow-pink-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              >
                <svg className="w-4 h-4 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Tambah Laporan
              </Link>
              <button
                onClick={() => document.getElementById('laporan-saya')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center justify-center gap-2 bg-white text-pink-600 border-2 border-pink-200 font-semibold text-sm px-7 py-3.5 rounded-xl hover:bg-pink-50 hover:border-pink-300 transition-all duration-300"
              >
                Laporan Saya
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Stats Card - Ringkasan Laporan */}
          <div className="w-full md:w-80 shrink-0 animate-fade-in-up delay-100">
            <div className="bg-white/80 backdrop-blur-sm border-2 border-pink-100 rounded-2xl p-6 shadow-xl shadow-pink-100/30 hover:shadow-2xl transition-all duration-300">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-500 rounded-xl flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-pink-600 text-xs font-bold uppercase tracking-wider">Ringkasan Laporan</p>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Total Laporan', value: stats.total, color: 'text-pink-600', bg: 'bg-pink-50', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
                  { label: 'Diproses', value: stats.proses, color: 'text-blue-600', bg: 'bg-blue-50', icon: 'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15' },
                  { label: 'Selesai', value: stats.selesai, color: 'text-green-600', bg: 'bg-green-50', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
                ].map((s) => (
                  <div key={s.label} className={`${s.bg} rounded-xl p-3 flex items-center justify-between group hover:scale-[1.02] transition-transform`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${s.bg} border border-${s.color.split('-')[1]}/20 flex items-center justify-center`}>
                        <svg className={`w-4 h-4 ${s.color}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                        </svg>
                      </div>
                      <span className="text-xs font-medium text-slate-500">{s.label}</span>
                    </div>
                    <span className={`text-xl font-bold ${s.color}`}>{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRACKING LAPORAN SAYA ── */}
      <section id="laporan-saya" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-pink-100 rounded-xl flex items-center justify-center">
                <svg className="w-4 h-4 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="text-xs font-bold text-pink-500 uppercase tracking-wider">Live Tracking</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Status Laporan Saya</h2>
            <p className="text-sm text-slate-400 mt-1">Pantau proses laporan Anda seperti tracking paket</p>
          </div>
          <Link
            href="/laporan/tambah"
            className="inline-flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-pink-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Buat Laporan Baru
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-pink-100 shadow-xl shadow-pink-100/20 p-6 md:p-8">
          <LaporanTracking laporan={myLaporan} onCancel={fetchLaporan} onRefresh={fetchLaporan} />
        </div>
      </section>

      {/* ── LIST LAPORAN USER LAIN ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 pt-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800">Laporan Terbaru</h2>
            <p className="text-sm text-slate-400 mt-1">Lihat laporan yang dibuat pengguna lain</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="bg-white border-2 border-pink-200 text-pink-600 text-sm font-semibold rounded-xl px-4 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-300 transition-all cursor-pointer"
            >
              <option value="Semua">📋 Semua Kategori</option>
              {kategoriList.map((kat) => (
                <option key={kat} value={kat}>
                  📌 {kat}
                </option>
              ))}
            </select>
            <Link
              href="/laporan/tambah"
              className="inline-flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-md shadow-pink-200 transition-all duration-300 hover:shadow-lg"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Tambah Laporan
            </Link>
          </div>
        </div>

        {loadingLaporan ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full animate-spin" />
          </div>
        ) : filteredLaporan.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-pink-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-pink-400 font-medium">Tidak ada laporan pada kategori ini</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLaporan.map((lap, idx) => (
              <Link
                key={lap.id}
                href={`/laporan/${lap.id}`}
                className="group bg-white rounded-2xl border border-pink-100 shadow-md shadow-pink-100/20 hover:shadow-xl hover:border-pink-200 transition-all duration-300 overflow-hidden hover:-translate-y-1"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="relative h-44 overflow-hidden">
                  {lap.image_url ? (
                    <img src={lap.image_url} alt="foto laporan" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-pink-100 to-pink-200 flex flex-col items-center justify-center">
                      <svg className="w-12 h-12 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-xs text-pink-400 mt-2">Tidak ada foto</span>
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md ${badgeStatus(lap.status)}`}>{lap.status === 'pending' ? 'Menunggu' : lap.status === 'diproses' ? 'Diproses' : 'Selesai'}</span>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-bold text-pink-500 bg-pink-50 px-2 py-0.5 rounded-full">{lap.kategori || 'Umum'}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-800 line-clamp-1 group-hover:text-pink-600 transition-colors">{lap.judul}</h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{lap.deskripsi}</p>
                  <div className="mt-4 pt-3 border-t border-pink-100 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <div className="w-5 h-5 rounded-full bg-pink-100 flex items-center justify-center">
                        <span className="text-[9px] font-bold text-pink-500">{lap.username?.[0]?.toUpperCase() || '?'}</span>
                      </div>
                      <span>{lap.username || 'Anonim'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span>{lap.lokasi?.split(',')[0] || '-'}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ── Cara kerja ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-pink-100 rounded-full px-4 py-1.5 mb-4">
            <span className="w-2 h-2 bg-pink-400 rounded-full" />
            <span className="text-[11px] font-semibold text-pink-600 uppercase tracking-wider">Cara Kerja</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800">3 Langkah Mudah</h2>
          <p className="text-slate-400 text-sm mt-2">Proses pelaporan yang cepat dan transparan</p>
          <div className="w-20 h-1 bg-pink-300 rounded-full mx-auto mt-4" />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <div key={step.num} className="relative bg-white rounded-2xl border-2 border-pink-100 shadow-lg shadow-pink-100/20 p-6 hover:shadow-xl hover:border-pink-200 transition-all duration-300 group hover:-translate-y-1">
              <div className="absolute -top-4 -right-4 w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">{step.num}</div>
              <div className="w-14 h-14 rounded-xl bg-pink-100 flex items-center justify-center mb-5 group-hover:bg-pink-500 group-hover:scale-110 transition-all duration-300">
                <div className="text-pink-500 group-hover:text-white transition-colors">{step.icon}</div>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-pink-600 transition-colors">{step.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-white border-y-2 border-pink-100 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 bg-pink-100 rounded-full px-4 py-1.5 mb-4">
              <span className="w-2 h-2 bg-pink-400 rounded-full" />
              <span className="text-[11px] font-semibold text-pink-600 uppercase tracking-wider">Keunggulan</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800">Mengapa Memilih Kami?</h2>
            <div className="w-20 h-1 bg-pink-300 rounded-full mx-auto mt-4" />
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f, idx) => (
              <div key={f.title} className="flex flex-col items-center text-center p-6 rounded-2xl border-2 border-pink-100 hover:border-pink-300 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 bg-white">
                <div className="w-16 h-16 rounded-2xl bg-pink-100 flex items-center justify-center mb-4 group-hover:bg-pink-500 transition-all duration-300">
                  <div className="text-pink-500 group-hover:text-white transition-colors">{f.icon}</div>
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-2 group-hover:text-pink-600 transition-colors">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t-2 border-pink-100 bg-white mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-500 rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-pink-500 to-pink-600 bg-clip-text text-transparent">YUKLapor!</span>
          </div>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} YUKLapor!. Semua hak dilindungi.</p>
          <div className="flex gap-6">
            {['Privasi', 'Ketentuan', 'Bantuan', 'Kontak'].map((item) => (
              <Link key={item} href="#" className="text-xs text-slate-400 hover:text-pink-500 transition-colors">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .delay-100 {
          animation-delay: 0.1s;
        }
      `}</style>
    </div>
  );
}
