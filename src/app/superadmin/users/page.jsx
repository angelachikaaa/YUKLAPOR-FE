'use client';

import Sidebar from '@/components/Sidebar';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

function RoleBadge({ role }) {
  const colors = {
    user: 'bg-pink-100 text-pink-600 border-pink-200',
    admin: 'bg-pink-200 text-pink-700 border-pink-300',
    super_admin: 'bg-pink-300 text-pink-800 border-pink-400',
  };
  const labels = {
    user: 'User',
    admin: 'Admin',
    super_admin: 'Super Admin',
  };
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${colors[role] || colors.user}`}>{labels[role] || role}</span>;
}

export default function KelolaUserPage() {
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    role: 'user',
    password: '',
  });

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      alert('Gagal mengambil data user');
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteUser(id) {
    if (!confirm('Yakin ingin menghapus user ini?')) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus user');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editingUser) {
        const updateData = { ...formData };
        if (!updateData.password) delete updateData.password;
        await api.put(`/users/${editingUser.id}`, updateData);
      } else {
        await api.post('/users/register', formData);
      }
      setShowModal(false);
      setEditingUser(null);
      setFormData({ username: '', email: '', role: 'user', password: '' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan user');
    }
  }

  function openEditModal(user) {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      role: user.role,
      password: '',
    });
    setShowModal(true);
  }

  const roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'admin', label: 'Admin' },
    { value: 'super_admin', label: 'Super Admin' },
  ];

  return (
    <div className="min-h-screen bg-pink-50 flex">
      <Sidebar role={user?.role} user={user} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-pink-100 px-8 h-16 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-pink-500 rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-pink-600">Kelola User</h1>
              <p className="text-[11px] text-pink-400 -mt-0.5">Manajemen akses pengguna sistem</p>
            </div>
          </div>
          <button
            onClick={() => {
              setEditingUser(null);
              setFormData({ username: '', email: '', role: 'user', password: '' });
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 bg-pink-500 hover:bg-pink-600 text-white text-[13px] font-semibold px-4 h-9 rounded-xl shadow-md shadow-pink-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Tambah User
          </button>
        </header>

        <main className="flex-1 p-8">
          <div className="bg-white rounded-2xl border border-pink-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            {/* Header tabel */}
            <div className="bg-pink-50 px-6 py-3 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-pink-400 rounded-full"></div>
                <p className="text-xs font-semibold text-pink-600 uppercase tracking-wider">Daftar Pengguna Sistem</p>
                <span className="ml-auto text-[11px] text-pink-400 bg-white/50 px-2 py-0.5 rounded-full">Total: {users.length} user</span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-pink-50/30 border-b border-pink-100">
                  <tr>
                    <th className="text-left text-xs font-semibold text-pink-400 px-6 py-3">ID</th>
                    <th className="text-left text-xs font-semibold text-pink-400 px-6 py-3">Username</th>
                    <th className="text-left text-xs font-semibold text-pink-400 px-6 py-3">Email</th>
                    <th className="text-left text-xs font-semibold text-pink-400 px-6 py-3">Role</th>
                    <th className="text-right text-xs font-semibold text-pink-400 px-6 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-20">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <div className="w-10 h-10 border-4 border-pink-200 border-t-pink-400 rounded-full animate-spin"></div>
                          <p className="text-sm text-pink-400 font-medium">Memuat data user...</p>
                        </div>
                      </td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-20">
                        <div className="flex flex-col items-center gap-4">
                          <div className="w-20 h-20 bg-pink-100 rounded-2xl flex items-center justify-center">
                            <svg className="w-10 h-10 text-pink-300" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                          </div>
                          <div className="text-center">
                            <p className="text-pink-400 font-medium">Belum ada user</p>
                            <p className="text-slate-400 text-sm mt-1">Klik tombol Tambah User untuk menambahkan</p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="group hover:bg-pink-50/50 transition-all duration-300">
                        <td className="px-6 py-3.5">
                          <span className="text-xs font-mono text-pink-400 bg-pink-50 px-2 py-1 rounded-md">#{u.id}</span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="text-sm font-semibold text-slate-700 group-hover:text-pink-500 transition-colors">{u.username}</span>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="text-xs text-slate-600">{u.email}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">
                          <RoleBadge role={u.role} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <button
                              onClick={() => openEditModal(u)}
                              className="text-[11px] font-semibold text-pink-500 bg-pink-50 border border-pink-200 px-3 py-1.5 rounded-lg hover:bg-pink-100 hover:border-pink-300 transition-all duration-200"
                            >
                              <div className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                Edit
                              </div>
                            </button>
                            {u.role !== 'super_admin' && (
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="text-[11px] font-semibold text-pink-600 bg-pink-50 border border-pink-200 px-3 py-1.5 rounded-lg hover:bg-pink-100 hover:border-pink-300 transition-all duration-200"
                              >
                                <div className="flex items-center gap-1">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                  Hapus
                                </div>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Modal Tambah/Edit User */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-pink-100 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-pink-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-pink-500 rounded-xl flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-pink-600">{editingUser ? 'Edit User' : 'Tambah User Baru'}</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-pink-500 transition-colors duration-200 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-pink-50">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-pink-500 uppercase tracking-wider mb-1.5">Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full border border-pink-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                    placeholder="Masukkan username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-pink-500 uppercase tracking-wider mb-1.5">Email</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-pink-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                    placeholder="user@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-pink-500 uppercase tracking-wider mb-1.5">Password {editingUser && <span className="font-normal normal-case text-slate-400">(Kosongkan jika tidak diubah)</span>}</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    type="password"
                    required={!editingUser}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full border border-pink-200 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all"
                    placeholder={editingUser ? 'Kosongkan jika tidak diubah' : 'Masukkan password'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-pink-500 uppercase tracking-wider mb-1.5">Role Akses</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                  </div>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full border border-pink-200 rounded-xl pl-9 pr-8 py-2.5 text-sm text-slate-700 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-100 transition-all appearance-none cursor-pointer"
                  >
                    {roleOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-pink-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-pink-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-pink-50 hover:border-pink-300 transition-all duration-200"
                >
                  Batal
                </button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-sm font-semibold shadow-md shadow-pink-200 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]">
                  {editingUser ? 'Simpan Perubahan' : 'Tambah User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
