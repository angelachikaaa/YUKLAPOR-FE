'use client';

import { useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { username, email, password });
      alert('Register berhasil, silakan login!');
      router.push('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Register gagal');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 px-4 py-10 overflow-hidden relative">
      {/* Decorative blobs */}
      <div className="pointer-events-none fixed -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-pink-200 to-blue-200 opacity-50 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-16 -left-16 w-72 h-72 rounded-full bg-gradient-to-br from-blue-200 to-pink-200 opacity-40 blur-3xl" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-xl shadow-pink-100 border border-pink-100 px-8 py-10">
        {/* Tombol kembali versi dalam card (opsional) */}
        <button onClick={() => router.push('/')} className="absolute top-4 left-4 text-pink-400 hover:text-pink-600 transition-colors" aria-label="Kembali">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Heading */}
        <h1 className="text-2xl font-semibold text-center text-slate-800 mb-1 tracking-tight">Buat Akun Baru</h1>
        <p className="text-sm text-center text-pink-400 mb-8">Daftar untuk mulai menggunakan layanan kami</p>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">Username</label>
            <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
              <svg className="w-4 h-4 text-pink-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                type="text"
                placeholder="nama pengguna"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                className="flex-1 bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">Email</label>
            <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
              <svg className="w-4 h-4 text-pink-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="flex-1 bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-pink-400 uppercase tracking-widest mb-1.5">Password</label>
            <div className="flex items-center gap-2 border-[1.5px] border-pink-100 bg-pink-50 rounded-xl px-3 py-2.5 focus-within:border-pink-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-pink-100 transition-all">
              <svg className="w-4 h-4 text-pink-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type="password"
                placeholder="buat password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="new-password"
                className="flex-1 bg-transparent text-sm text-slate-700 placeholder-pink-200 outline-none"
              />
            </div>
          </div>

          {/* Submit button — solid pink, no gradient */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-pink-500 hover:bg-pink-600 text-white text-sm font-semibold tracking-wide shadow-md shadow-pink-200 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Mendaftar...' : 'Daftar'}
          </button>
        </form>

        {/* Login link */}
        <p className="text-center text-sm text-pink-400 mt-5">
          Sudah punya akun?{' '}
          <Link href="/login" className="font-semibold text-pink-500 hover:underline">
            Masuk sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
