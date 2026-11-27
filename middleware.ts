import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

const roleRoutes: Record<string, string> = {
  SUPER_ADMIN: '/superadmin',
  ADMIN_CABANG: '/admin-cabang',
  STAF_CS: '/cs',
  PELANGGAN: '/pelanggan',
};

const protectedPrefixes = ['/superadmin', '/admin-cabang', '/cs', '/pelanggan'];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedPrefixes.some((prefix) =>
    path.startsWith(prefix)
  );

  const cookie = req.cookies.get('session_token')?.value;
  const session = await decrypt(cookie);

  // 1. Jika mengakses rute terproteksi tanpa login -> lempar ke /login
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  // 2. Jika sudah login dan membuka /login -> arahkan ke dashboard masing-masing
  if (path === '/login' && session) {
    const target = roleRoutes[session.role] || '/';
    return NextResponse.redirect(new URL(target, req.nextUrl));
  }

  // 3. Validasi RBAC: Pastikan role sesuai dengan prefix URL yang diakses
  if (isProtectedRoute && session) {
    const allowedPrefix = roleRoutes[session.role];
    if (!path.startsWith(allowedPrefix)) {
      return NextResponse.redirect(new URL(allowedPrefix, req.nextUrl));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};