'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function DetailLaporanPage() {
  const { id } = useParams();
  const router = useRouter();
  const [laporan, setLaporan] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [isi, setIsi] = useState('');
  const [loadingKomentar, setLoadingKomentar] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    fetchDetail();
    fetchKomentar();
  }, [id]);

  async function fetchDetail() {
    try {
      const res = await api.get(`/laporan/${id}`);
      setLaporan(res.data);
    } catch {
      alert('Gagal ambil detail laporan');
    }
  }

  async function fetchKomentar() {
    try {
      const res = await api.get(`/komentar/${id}`);
      setKomentar(res.data);
    } catch {
      alert('Gagal ambil komentar');
    }
  }

  async function handleKomentar(e) {
    e.preventDefault();
    if (!isi.trim()) return;
    setLoadingKomentar(true);
    try {
      await api.post('/komentar', { laporan_id: id, isi });
      setIsi('');
      fetchKomentar();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal kirim komentar');
    } finally {
      setLoadingKomentar(false);
    }
  }

  const STATUS_CONFIG = {
    pending: { label: 'Pending', dot: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    diproses: { label: 'Diproses', dot: 'bg-blue-400', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    selesai: { label: 'Selesai', dot: 'bg-green-400', badge: 'bg-green-50 text-green-700 border-green-200' },
  };

  const isAdminOrSuperAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  if (!laporan) {
    return (
      <div className="min-h-screen bg-pink-50">
        {!isAdminOrSuperAdmin && <Navbar />}
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-pink-500 border-r-transparent"></div>
            <p className="mt-4 text-pink-400 text-sm font-medium">Memuat data laporan...</p>
          </div>
        </div>
      </div>
    );
  }

  const cfg = STATUS_CONFIG[laporan.status] ?? STATUS_CONFIG.pending;

  return (
    <div className="min-h-screen bg-pink-50">
      {/* Navbar hanya untuk user biasa (bukan admin/superadmin) */}
      {!isAdminOrSuperAdmin && <Navbar />}

      {/* Header - SAMA PERSIS dengan halaman tambah */}
      <div className="bg-pink-100 border-b border-pink-200 px-6 py-8 pb-14">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-pink-400 hover:text-pink-600 text-xs font-medium mb-3 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Kembali
          </button>

          <h1 className="text-pink-800 text-2xl font-bold tracking-tight">Detail Laporan</h1>
          <p className="text-pink-400 text-sm mt-1">Informasi lengkap laporan masyarakat</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 -mt-8 pb-16">
        {/* Card Utama - SAMA PERSIS dengan style form tambah */}
        <div className="bg-white rounded-3xl shadow-sm shadow-pink-100 border border-pink-100 p-6 sm:p-8 mb-6">
          <div className="space-y-5">
            {/* Status dan Kategori - Badge style */}
            <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-pink-100">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-pink-50 text-pink-600 border border-pink-200">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                </svg>
                {laporan.kategori}
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${cfg.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {cfg.label}
              </span>
            </div>

            {/* Preview Image - SAMA PERSIS */}
            {laporan.image_url && (
              <div className="relative rounded-2xl overflow-hidden border-[1.5px] border-pink-200">
                <img src={laporan.image_url} alt="Foto laporan" className="w-full h-64 object-cover" />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/40 to-transparent px-3 py-2">
                  <p className="text-white text-xs font-medium">Foto Pendukung</p>
                </div>
              </div>
            )}

            {/* Judul - SAMA PERSIS dengan form */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">JUDUL LAPORAN</label>
              <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5">
                <span className="text-pink-300 shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </span>
                <p className="flex-1 bg-transparent text-sm text-slate-700">{laporan.judul}</p>
              </div>
            </div>

            {/* Lokasi - SAMA PERSIS */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">LOKASI KEJADIAN</label>
              <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5">
                <span className="text-pink-300 shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </span>
                <p className="flex-1 bg-transparent text-sm text-slate-700">{laporan.lokasi}</p>
              </div>
            </div>

            {/* Informasi Pelapor & Tanggal */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">DILAPORKAN OLEH</label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5">
                  <span className="text-pink-300 shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </span>
                  <p className="flex-1 bg-transparent text-sm text-slate-700">{laporan.username || 'Anonymous'}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">TANGGAL KEJADIAN</label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5">
                  <span className="text-pink-300 shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <p className="flex-1 bg-transparent text-sm text-slate-700">
                    {new Date(laporan.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Deskripsi - SAMA PERSIS */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">DESKRIPSI LAPORAN</label>
              <div className="border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5">
                <p className="w-full bg-transparent text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{laporan.deskripsi}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bagian Komentar - SAMA PERSIS dengan style form */}
        <div className="bg-white rounded-3xl shadow-sm shadow-pink-100 border border-pink-100 p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-pink-100">
            <div className="w-6 h-6 rounded-lg bg-pink-100 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-pink-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-sm font-semibold text-pink-600 uppercase tracking-widest">Komentar</h2>
            <span className="ml-auto text-xs text-pink-400 bg-pink-50 px-2 py-0.5 rounded-full">{komentar.length}</span>
          </div>

          {/* Daftar Komentar */}
          <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
            {komentar.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto bg-pink-50 rounded-full flex items-center justify-center mb-3">
                  <svg className="w-8 h-8 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-pink-400 font-medium">Belum ada komentar</p>
                <p className="text-slate-400 text-sm mt-1">Jadilah yang pertama memberikan komentar</p>
              </div>
            ) : (
              komentar.map((k) => (
                <div key={k.id} className="border-[1.5px] border-pink-100 bg-pink-50 rounded-xl p-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-pink-200 flex items-center justify-center flex-shrink-0">
                      <span className="text-pink-600 text-xs font-bold">{k.username?.[0]?.toUpperCase() ?? '?'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-slate-700">{k.username}</span>
                        <span className="text-xs text-pink-300">{new Date(k.created_at).toLocaleDateString('id-ID')}</span>
                      </div>
                      <p className="text-slate-600 text-sm leading-relaxed">{k.isi}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="h-px bg-pink-100 my-4" />

          {/* Form Tambah Komentar - SAMA PERSIS dengan form tambah laporan */}
          <div>
            <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">TAMBAHKAN KOMENTAR</label>
            <div className="border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
              <textarea placeholder="Tulis komentar Anda di sini..." value={isi} onChange={(e) => setIsi(e.target.value)} rows={4} className="w-full bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none resize-none" />
            </div>
            <p className="text-[11px] text-slate-400 mt-1 text-right">{isi.length} karakter</p>

            <div className="flex gap-3 pt-4 mt-2">
              <button onClick={() => router.back()} className="flex-1 text-center text-sm font-semibold text-pink-400 border-[1.5px] border-pink-200 rounded-xl py-2.5 hover:bg-pink-50 transition-colors">
                Batal
              </button>
              <button
                onClick={handleKomentar}
                disabled={loadingKomentar || !isi.trim()}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-pink-400 text-white text-sm font-bold py-2.5 rounded-xl shadow-md shadow-pink-200 hover:bg-pink-500 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingKomentar ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Mengirim...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                    Kirim Komentar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
