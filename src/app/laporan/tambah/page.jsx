'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { kategoriList } from '@/lib/kategori';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';

export default function TambahLaporanPage() {
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [kategori, setKategori] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImage(null);
    setPreview(null);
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

      if (image) {
        formData.append('image', image);
      }

      const token = localStorage.getItem('token');

      await api.post('/laporan', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert('Laporan berhasil dikirim');

      // kembali ke halaman sebelumnya
      router.back();
    } catch (err) {
      console.error(err);

      alert(err.response?.data?.message || 'Gagal membuat laporan');
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    {
      label: 'Judul Laporan',
      required: true,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
      content: (
        <input type="text" placeholder="Contoh: Jalan rusak di depan SDN 01" value={judul} onChange={(e) => setJudul(e.target.value)} required className="flex-1 bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none" />
      ),
    },
    {
      label: 'Lokasi',
      required: true,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      content: (
        <input type="text" placeholder="Contoh: Jl. Merdeka No. 12, Jakarta" value={lokasi} onChange={(e) => setLokasi(e.target.value)} required className="flex-1 bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none" />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-pink-50">
      <Navbar />

      {/* Header (DISAMAKAN dengan laporan/[id]/page.jsx) */}
      <div className="bg-pink-100 border-b border-pink-200 px-6 py-8 pb-14">
        <div className="max-w-2xl mx-auto">
          <button type="button" onClick={() => router.back()} className="inline-flex items-center gap-1.5 text-pink-400 hover:text-pink-600 text-xs font-medium mb-3 transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Kembali
          </button>

          <h1 className="text-pink-800 text-2xl font-bold tracking-tight">Buat Laporan Baru</h1>
          <p className="text-pink-400 text-sm mt-1">Isi formulir berikut dengan lengkap dan jelas</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 sm:px-6 -mt-8 pb-16">
        <div className="bg-white rounded-3xl shadow-sm shadow-pink-100 border border-pink-100 p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Judul & Lokasi */}
            {fields.map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">
                  {f.label} {f.required && <span className="text-pink-400">*</span>}
                </label>

                <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                  <span className="text-pink-300 shrink-0">{f.icon}</span>
                  {f.content}
                </div>
              </div>
            ))}

            {/* Kategori */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">
                Kategori <span className="text-pink-400">*</span>
              </label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-300">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </span>

                <select
                  value={kategori}
                  onChange={(e) => setKategori(e.target.value)}
                  required
                  className="w-full appearance-none border-[1.5px] border-pink-100 bg-pink-50 rounded-xl pl-9 pr-9 py-2.5 text-sm text-slate-700 outline-none focus:border-pink-400 focus:bg-white focus:ring-2 focus:ring-pink-100 transition-all"
                >
                  <option value="">-- Pilih Kategori --</option>
                  {kategoriList.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>

                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-pink-300 pointer-events-none">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Deskripsi */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">
                Deskripsi <span className="text-pink-400">*</span>
              </label>

              <div className="border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
                <textarea
                  placeholder="Jelaskan masalah secara detail — kapan terjadi, dampaknya, dan informasi penting lainnya..."
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  required
                  rows={5}
                  className="w-full bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none resize-none"
                />
              </div>

              <p className="text-[11px] text-slate-400 mt-1 text-right">{deskripsi.length} karakter</p>
            </div>

            {/* Upload Foto */}
            <div>
              <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">
                Foto Pendukung <span className="text-slate-300 font-normal normal-case">(opsional)</span>
              </label>

              {preview ? (
                <div className="relative rounded-2xl overflow-hidden border-[1.5px] border-pink-200">
                  <img src={preview} alt="Preview" className="w-full h-48 object-cover" />

                  <button type="button" onClick={removeImage} className="absolute top-2 right-2 bg-white/90 hover:bg-white text-red-400 rounded-full w-7 h-7 flex items-center justify-center shadow transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/40 to-transparent px-3 py-2">
                    <p className="text-white text-xs font-medium truncate">{image?.name}</p>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-2 border-[1.5px] border-dashed border-pink-200 bg-pink-50 rounded-2xl py-8 cursor-pointer hover:border-pink-400 hover:bg-pink-50/80 transition-all group">
                  <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center text-pink-400 group-hover:bg-pink-200 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>

                  <p className="text-sm font-medium text-pink-400">Klik untuk unggah foto</p>
                  <p className="text-xs text-slate-400">PNG, JPG, JPEG hingga 5MB</p>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                </label>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-pink-100" />

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <Link href="/dashboard" className="flex-1 text-center text-sm font-semibold text-pink-400 border-[1.5px] border-pink-200 rounded-xl py-3 hover:bg-pink-50 transition-colors">
                Batal
              </Link>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-pink-400 text-white text-sm font-bold py-3 rounded-xl shadow-md shadow-pink-200 hover:bg-pink-500 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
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
                    Kirim Laporan
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
