import { NextResponse } from 'next/server';
import { config } from '@/lib/config';
import { ClinicCalendarService } from '@/lib/services/ClinicCalendarService';

export async function GET(request: Request) {
  // Admin auth checking is slightly complex in callbacks because redirect comes from Google.
  // The state parameter can be used to pass a JWT or we can rely on the admin_session cookie which is HttpOnly.
  // Assuming the browser sends the admin_session cookie with the redirect.

  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    console.error('[Calendar Auth] Error from Google:', error);
    return NextResponse.redirect(new URL('/admin/settings?calendar_error=true', config.app.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/admin/settings?calendar_error=missing_code', config.app.url));
  }

  try {
    const success = await ClinicCalendarService.exchangeCodeForRefreshToken(code);
    if (success) {
      return NextResponse.redirect(new URL('/admin/settings?calendar_success=true', config.app.url));
    } else {
      return NextResponse.redirect(new URL('/admin/settings?calendar_error=token_exchange', config.app.url));
    }
  } catch (err) {
    console.error('[Calendar Auth] Exception:', err);
    return NextResponse.redirect(new URL('/admin/settings?calendar_error=true', config.app.url));
  }
}
