'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function Home() {
  const [laporan, setLaporan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // Stats dihitung dari data real
  const totalMasuk = laporan.length;
  const totalDitindak = laporan.filter((l) => l.status === 'diproses' || l.status === 'selesai').length;
  const pctDitindak = totalMasuk > 0 ? Math.round((totalDitindak / totalMasuk) * 100) : 0;

  // 3 laporan terbaru untuk preview card
  const terbaru = [...laporan].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  useEffect(() => {
    api
      .get('/laporan')
      .then((res) => setLaporan(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const statusConfig = (status) => {
    if (status === 'selesai') return { dot: 'bg-emerald-400', badge: 'text-emerald-600 bg-emerald-50 border-emerald-200', label: 'Selesai' };
    if (status === 'diproses') return { dot: 'bg-sky-400', badge: 'text-sky-600 bg-sky-50 border-sky-200', label: 'Diproses' };
    return { dot: 'bg-pink-400', badge: 'text-pink-600 bg-pink-50 border-pink-200', label: 'Pending' };
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* ── Navbar Sticky ── */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-pink-500/95 backdrop-blur-md shadow-lg' : 'bg-pink-500 shadow-md'}`}>
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-all">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-white font-bold text-base tracking-tight">YUKLapor!</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/login" className="text-[13px] font-semibold text-white/90 hover:text-white px-3.5 py-1.5 rounded-xl hover:bg-white/10 transition-all duration-300">
              Masuk
            </Link>
            <Link href="/register" className="text-[13px] font-semibold bg-white hover:bg-pink-50 text-pink-500 px-4 py-1.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg">
              Daftar
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section with Padding Top for Fixed Navbar ── */}
      <section className="flex-1 max-w-5xl mx-auto w-full px-6 pt-28 pb-20 flex flex-col lg:flex-row items-center gap-12">
        {/* Left - Animasi fade in */}
        <div className="flex-1 max-w-lg yuklapor-fade-in-up">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-pink-500 bg-pink-50 border border-pink-100 px-3 py-1 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
            Sistem Pengaduan Masyarakat
          </span>

          <h1 className="yuklapor-hero-title font-bold text-slate-900 leading-tight tracking-tight mb-4">
            Laporan Anda,
            <br />
            <span className="text-pink-500 relative inline-block">
              Suara yang Didengar
              <svg className="absolute -bottom-2 left-0 w-full h-2 text-pink-200" viewBox="0 0 200 8" preserveAspectRatio="none">
                <path d="M0 4 Q 50 0, 100 4 T 200 4" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </span>
          </h1>

          <p className="text-slate-500 text-[15px] leading-relaxed mb-8">Sampaikan masalah lingkungan, fasilitas umum, dan layanan publik langsung ke pihak yang berwenang. Cepat, mudah, dan transparan.</p>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white text-[13px] font-semibold px-5 py-2.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              Buat Laporan Sekarang
              <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link href="/login" className="text-[13px] font-semibold text-slate-400 hover:text-pink-500 transition-colors duration-300">
              Sudah punya akun?
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-8 mt-10 pt-8 border-t border-pink-100">
            {loading ? (
              Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="animate-pulse space-y-1.5">
                  <div className="h-5 w-12 bg-pink-100 rounded" />
                  <div className="h-3 w-20 bg-pink-100 rounded" />
                </div>
              ))
            ) : (
              <>
                <div className="group cursor-pointer">
                  <p className="text-2xl font-bold text-slate-800 leading-none group-hover:text-pink-500 transition-colors">{totalMasuk.toLocaleString('id-ID')}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Laporan masuk</p>
                </div>
                <div className="w-px h-8 bg-pink-200" />
                <div className="group cursor-pointer">
                  <p className="text-2xl font-bold text-slate-800 leading-none group-hover:text-pink-500 transition-colors">{pctDitindak}%</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Ditindaklanjuti</p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right — Laporan Terbaru Card dengan efek hover */}
        <div className="w-full max-w-[340px] flex-shrink-0 yuklapor-fade-in-up yuklapor-delay-100">
          <div className="bg-white border border-pink-100 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
            {/* Card header */}
            <div className="bg-pink-50 border-b border-pink-100 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-pink-200 rounded-lg flex items-center justify-center">
                  <svg className="w-3 h-3 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <span className="text-[12px] font-semibold text-pink-600">Laporan Terbaru</span>
              </div>
              {!loading && <span className="text-[10px] text-pink-400 bg-white/70 px-2 py-0.5 rounded-full">{totalMasuk} total</span>}
            </div>

            {/* Card items dengan hover effect */}
            <div className="divide-y divide-pink-50 min-h-[140px]">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="px-4 py-3 flex items-start gap-3 animate-pulse">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5 bg-pink-200 flex-shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-2.5 bg-pink-100 rounded w-3/4" />
                      <div className="h-2 bg-pink-100 rounded w-1/3" />
                    </div>
                    <div className="h-4 w-14 bg-pink-100 rounded-full" />
                  </div>
                ))
              ) : terbaru.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <div className="w-12 h-12 mx-auto bg-pink-100 rounded-xl flex items-center justify-center mb-3">
                    <svg className="w-6 h-6 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-[12px] text-pink-400 font-medium">Belum ada laporan</p>
                  <p className="text-[10px] text-slate-400 mt-1">Jadilah yang pertama</p>
                </div>
              ) : (
                terbaru.map((item, idx) => {
                  const s = statusConfig(item.status);
                  return (
                    <div key={item.id} className="px-4 py-3 flex items-start gap-3 hover:bg-pink-50/50 transition-all duration-300 cursor-pointer group-item" style={{ animationDelay: `${idx * 50}ms` }}>
                      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${s.dot} animate-pulse`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-slate-700 group-hover:text-pink-500 transition-colors truncate">{item.judul}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{item.kategori}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${s.badge}`}>{s.label}</span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Progress bar */}
            <div className="px-4 py-3 bg-pink-50/50 border-t border-pink-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] text-pink-500 font-medium">Tingkat penyelesaian</span>
                <span className="text-[11px] font-bold text-pink-600">{loading ? '—' : `${pctDitindak}%`}</span>
              </div>
              <div className="w-full bg-pink-200 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-pink-400 rounded-full transition-all duration-1000 ease-out" style={{ width: loading ? '0%' : `${pctDitindak}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="border-t border-pink-100 bg-pink-50/30 py-16">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-[13px] font-semibold text-pink-400 uppercase tracking-wider mb-2">Kenapa YUKLapor!?</p>
            <div className="w-16 h-0.5 bg-pink-300 mx-auto rounded-full" />
            <h2 className="text-xl font-bold text-slate-800 mt-4">Layanan Pengaduan Terpercaya</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: 'M13 10V3L4 14h7v7l9-11h-7z',
                title: 'Cepat & mudah',
                desc: 'Buat laporan dalam hitungan menit dari mana saja.',
              },
              {
                icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                title: 'Tracking status',
                desc: 'Pantau perkembangan laporan Anda secara real-time.',
              },
              {
                icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
                title: 'Upload foto bukti',
                desc: 'Sertakan gambar untuk memperjelas laporan Anda.',
              },
              {
                icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                title: 'Dikelola admin',
                desc: 'Tim admin terverifikasi menangani setiap laporan.',
              },
            ].map((f, idx) => (
              <div key={f.title} className="group bg-white rounded-2xl border border-pink-100 p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="w-11 h-11 rounded-xl bg-pink-100 flex items-center justify-center mb-4 group-hover:bg-pink-500 transition-all duration-300">
                  <svg className="w-5 h-5 text-pink-500 group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                  </svg>
                </div>
                <p className="text-[14px] font-semibold text-slate-800 mb-1 group-hover:text-pink-500 transition-colors">{f.title}</p>
                <p className="text-[12px] text-slate-400 leading-relaxed group-hover:text-slate-500 transition-colors">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="max-w-5xl mx-auto w-full px-6 py-16">
        <div className="bg-pink-500 rounded-2xl px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="text-center sm:text-left">
            <p className="text-white font-bold text-xl leading-snug mb-1">Siap menyampaikan laporan?</p>
            <p className="text-pink-100 text-[13px]">Bergabung dengan ribuan warga yang sudah melapor.</p>
          </div>
          <Link href="/register" className="flex-shrink-0 bg-white text-pink-500 hover:bg-pink-50 text-[13px] font-bold px-7 py-2.5 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5">
            Daftar Gratis →
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-pink-100 bg-white mt-auto">
        <div className="max-w-5xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-pink-100 rounded-lg flex items-center justify-center">
              <svg className="w-3 h-3 text-pink-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-[11px] text-pink-400">© 2026 YUKLapor!.</p>
          </div>
          <div className="flex items-center gap-6">
            {['Privasi', 'Ketentuan', 'Kontak', 'Tentang'].map((l) => (
              <Link key={l} href="#" className="text-[11px] text-pink-400 hover:text-pink-500 transition-colors duration-300 hover:-translate-y-0.5 inline-block">
                {l}
              </Link>
            ))}
          </div>
        </div>
      </footer>

      {/* ── FIX: Hapus "jsx" dari style tag untuk menghindari hydration error ── */}
      <style>{`
        @keyframes yuklapor-fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .yuklapor-fade-in-up {
          animation: yuklapor-fadeInUp 0.6s ease-out forwards;
          opacity: 0;
        }
        .yuklapor-delay-100 {
          animation-delay: 0.1s;
        }
        .yuklapor-hero-title {
          font-size: 3.5rem;
        }
        @media (max-width: 768px) {
          .yuklapor-hero-title {
            font-size: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
}
