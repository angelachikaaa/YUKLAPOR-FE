import { NextResponse } from 'next/server';

export function middleware(req) {
  const token = req.cookies.get('token')?.value;
  const pathname = req.nextUrl.pathname;

  // ✅ halaman auth & root boleh diakses tanpa login
  const publicRoutes = ['/', '/login', '/register'];

  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // ❌ kalau belum login lempar ke login
  if (!token) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/homepage/:path*', '/dashboard/:path*', '/admin/:path*', '/superadmin/:path*', '/laporan/:path*', '/profile/:path*'],
};
