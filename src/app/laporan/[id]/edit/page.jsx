'use client';

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import { kategoriList } from '@/lib/kategori';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

const statusList = [
  { value: 'pending', label: 'Pending' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
];

export default function EditLaporanSuperadminPage() {
  const params = useParams();
  const id = params?.id;
  const router = useRouter();

  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [kategori, setKategori] = useState('');
  const [status, setStatus] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [pelapor, setPelapor] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!id) return;
    async function fetchLaporan() {
      try {
        const token = localStorage.getItem('token');
        const res = await api.get(`/laporan/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const d = res.data;
        setJudul(d.judul || '');
        setDeskripsi(d.deskripsi || '');
        setLokasi(d.lokasi || '');
        setKategori(d.kategori || '');
        setStatus(d.status || 'pending');
        setExistingImage(d.image_url || null);
        setPelapor({ username: d.username, created_at: d.created_at });
      } catch {
        alert('Gagal memuat data laporan');
      } finally {
        setFetching(false);
      }
    }
    fetchLaporan();
  }, [id]);

  function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setExistingImage(null);
  }

  function removeImage() {
    setImage(null);
    setPreview(null);
    setExistingImage(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('judul', judul);
      formData.append('deskripsi', deskripsi);
      formData.append('lokasi', lokasi);
      formData.append('kategori', kategori);
      formData.append('status', status);
      if (image) formData.append('image', image);

      const token = localStorage.getItem('token');
      await api.put(`/laporan/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      router.push(`/laporan/${id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan perubahan');
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="min-h-screen bg-pink-50">
        <Navbar />
        <div className="flex items-center justify-center mt-24 text-pink-300 text-sm">Memuat data...</div>
      </div>
    );
  }

  const iconPencil = (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  const iconPin = (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const iconTag = (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );

  const iconChevron = (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );

  const iconStatus = (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-pink-50">
      <Navbar />

      {/* Header */}
      <div className="bg-pink-100 border-b border-pink-200 px-6 py-8 pb-14">
        <div className="max-w-2xl mx-auto">
          <Link href={`/laporan/${id}`} className="inline-flex items-center gap-1.5 text-pink-400 hover:text-pink-600 text-xs font-medium mb-3 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Kembali ke Detail
          </Link>
          <div className="flex items-center gap-2.5 mb-1">
            <h1 className="text-pink-800 text-2xl font-bold tracking-tight">Edit Laporan</h1>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-pink-200 text-pink-600 px-2.5 py-1 rounded-full">Superadmin</span>
          </div>
          <p className="text-pink-400 text-sm mt-1">Ubah semua informasi laporan sesuai kebutuhan</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 -mt-8 pb-16">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Card: Informasi Laporan */}
          <div className="bg-white rounded-3xl shadow-sm shadow-pink-100 border border-pink-100 p-6 sm:p-8">
            <p className="text-xs font-bold text-pink-800 mb-5 flex items-center gap-2">
              <svg className="w-4 h-4 text-pink-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Informasi Laporan
            </p>

            <div className="space-y-4">
              {/* Judul */}
              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">
                  Judul Laporan <span className="text-pink-300">*</span>
                </label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                  <span className="text-pink-300 shrink-0">{iconPencil}</span>
                  <input
                    type="text"
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    required
                    placeholder="Contoh: Jalan rusak di depan SDN 01"
                    className="flex-1 bg-transparent text-sm text-pink-700 placeholder-pink-200 outline-none"
                  />
                </div>
              </div>

              {/* Lokasi */}
              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">
                  Lokasi <span className="text-pink-300">*</span>
                </label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                  <span className="text-pink-300 shrink-0">{iconPin}</span>
                  <input
                    type="text"
                    value={lokasi}
                    onChange={(e) => setLokasi(e.target.value)}
                    required
                    placeholder="Contoh: Jl. Merdeka No. 12, Jakarta"
                    className="flex-1 bg-transparent text-sm text-pink-700 placeholder-pink-200 outline-none"
                  />
                </div>
              </div>

              {/* Kategori & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">
                    Kategori <span className="text-pink-300">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-300">{iconTag}</span>
                    <select
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value)}
                      required
                      className="w-full appearance-none border-[1.5px] border-pink-100 bg-pink-50 rounded-xl pl-9 pr-9 py-2.5 text-sm text-pink-700 outline-none focus:border-pink-300 focus:bg-white focus:ring-2 focus:ring-pink-100 transition-all"
                    >
                      <option value="">-- Pilih --</option>
                      {kategoriList.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-pink-300 pointer-events-none">{iconChevron}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">Status</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-300">{iconStatus}</span>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full appearance-none border-[1.5px] border-pink-100 bg-pink-50 rounded-xl pl-9 pr-9 py-2.5 text-sm text-pink-700 outline-none focus:border-pink-300 focus:bg-white focus:ring-2 focus:ring-pink-100 transition-all"
                    >
                      {statusList.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-pink-300 pointer-events-none">{iconChevron}</span>
                  </div>
                </div>
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">
                  Deskripsi <span className="text-pink-300">*</span>
                </label>
                <div className="border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                  <textarea
                    value={deskripsi}
                    onChange={(e) => setDeskripsi(e.target.value)}
                    required
                    rows={5}
                    placeholder="Jelaskan masalah secara detail..."
                    className="w-full bg-transparent text-sm text-pink-700 placeholder-pink-200 outline-none resize-none"
                  />
                </div>
                <p className="text-[11px] text-pink-300 mt-1 text-right">{deskripsi.length} karakter</p>
              </div>

              {/* Foto */}
              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">
                  Foto Pendukung <span className="text-pink-200 font-normal normal-case">(opsional)</span>
                </label>

                {preview || existingImage ? (
                  <div className="relative rounded-2xl overflow-hidden border-[1.5px] border-pink-200">
                    <img src={preview || existingImage} alt="Preview" className="w-full h-48 object-cover" />
                    <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-white/90 hover:bg-white text-red-400 rounded-full w-7 h-7 flex items-center justify-center shadow transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-pink-900/30 px-3 py-2">
                      <p className="text-white text-xs font-medium truncate">{image?.name || 'Foto saat ini'}</p>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center gap-2 border-[1.5px] border-dashed border-pink-200 bg-pink-50 rounded-2xl py-8 cursor-pointer hover:border-pink-300 hover:bg-pink-50/80 transition-all group">
                    <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center text-pink-300 group-hover:bg-pink-200 transition-colors">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-pink-400">Klik untuk unggah foto</p>
                    <p className="text-xs text-pink-300">PNG, JPG, JPEG hingga 5MB</p>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                  </label>
                )}
              </div>
            </div>
          </div>

          {/* Card: Informasi Pelapor (read-only) */}
          <div className="bg-white rounded-3xl shadow-sm shadow-pink-100 border border-pink-100 p-6 sm:p-8">
            <p className="text-xs font-bold text-pink-800 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-pink-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Informasi Pelapor
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">Nama Pelapor</label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 opacity-60 cursor-not-allowed">
                  <svg className="w-4 h-4 text-pink-200 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-sm text-pink-500">{pelapor.username || '-'}</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-1.5">Tanggal Laporan</label>
                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 opacity-60 cursor-not-allowed">
                  <svg className="w-4 h-4 text-pink-200 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-sm text-pink-500">
                    {pelapor.created_at
                      ? new Date(pelapor.created_at).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })
                      : '-'}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-pink-300 mt-3 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Data pelapor tidak dapat diubah
            </p>
          </div>

          {/* Actions */}
          <div className="h-px bg-pink-100" />
          <div className="flex gap-3 pt-1">
            <Link href={`/laporan/${id}`} className="flex-1 text-center text-sm font-semibold text-pink-400 border-[1.5px] border-pink-200 rounded-xl py-3 hover:bg-pink-50 transition-colors">
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-pink-400 text-white text-sm font-bold py-3 rounded-xl shadow-sm shadow-pink-100 hover:bg-pink-500 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Menyimpan...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
