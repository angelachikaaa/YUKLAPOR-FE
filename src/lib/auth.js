export function saveAuth(token, role, user) {
  // localStorage (buat frontend axios dll)
  localStorage.setItem('token', token);
  localStorage.setItem('role', role);
  localStorage.setItem('user', JSON.stringify(user));

  // cookie (buat middleware nextjs)
  document.cookie = `token=${token}; path=/`;
  document.cookie = `role=${role}; path=/`;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('user');

  // hapus cookie juga
  document.cookie = 'token=; path=/; max-age=0';
  document.cookie = 'role=; path=/; max-age=0';

  window.location.href = '/login';
}

export function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function getRole() {
  return localStorage.getItem('role');
}
