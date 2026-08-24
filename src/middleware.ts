import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySession } from '@/lib/security';

// A simple in-memory store for rate limiting login attempts (Stubbed for Edge environment)
// In a true production environment with multiple edge nodes, use Redis (e.g. Upstash)
const rateLimitMap = new Map<string, { count: number, timestamp: number }>();

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Rate Limiting on Login (Admin & Staff)
  if ((path === '/admin/login' || path === '/staff/login') && request.method === 'POST') {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const now = Date.now();
    const limitRecord = rateLimitMap.get(ip) || { count: 0, timestamp: now };
    
    if (now - limitRecord.timestamp > 60000) {
      limitRecord.count = 1;
      limitRecord.timestamp = now;
    } else {
      limitRecord.count++;
    }
    
    rateLimitMap.set(ip, limitRecord);
    
    if (limitRecord.count > 10) {
      return new NextResponse('Too many login attempts. Please try again later.', { status: 429 });
    }
  }

  // Admin Route Protection
  if (
    path.startsWith('/admin') &&
    !path.startsWith('/admin/login') &&
    !path.startsWith('/admin/forgot-password') &&
    !path.startsWith('/admin/reset-password')
  ) {
    const sessionCookie = request.cookies.get('admin_session');

    if (!sessionCookie || !sessionCookie.value) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    // Cryptographically verify the HMAC signed session
    const payload = await verifySession(sessionCookie.value);
    
    if (!payload) {
      // Session forged, expired, or malformed
      console.warn(`[SECURITY] Invalid session attempt blocked from IP: ${request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'}`);
      const response = NextResponse.redirect(new URL('/admin/login', request.url));
      response.cookies.delete('admin_session');
      return response;
    }
  }

  // If going to login page while already authenticated, redirect to dashboard
  if (path === '/admin/login' || path === '/staff/login' || path === '/staff') {
    const sessionCookie = request.cookies.get('admin_session');
    if (sessionCookie && sessionCookie.value) {
      const payload = await verifySession(sessionCookie.value);
      if (payload) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
    }
    // If they hit /staff directly and aren't authenticated, send to /staff/login
    if (path === '/staff') {
      return NextResponse.redirect(new URL('/staff/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/staff/:path*'],
};
