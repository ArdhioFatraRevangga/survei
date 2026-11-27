import { NextRequest, NextResponse } from 'next/server';
import { decrypt } from '@/lib/auth';

const roleRoutes: Record<string, string> = {
  SUPER_ADMIN: '/superadmin',
  ADMIN_CABANG: '/admin-cabang',
};

const protectedPrefixes = ['/superadmin', '/admin-cabang'];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isProtectedRoute = protectedPrefixes.some((prefix) =>
    path.startsWith(prefix)
  );

  const cookie = req.cookies.get('session_token')?.value;
  const session = await decrypt(cookie);

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  if (path === '/login' && session) {
    const target = roleRoutes[session.role] || '/';
    return NextResponse.redirect(new URL(target, req.nextUrl));
  }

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