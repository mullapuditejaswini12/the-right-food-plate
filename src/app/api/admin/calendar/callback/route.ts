import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { config } from '@/lib/config';
import { ClinicCalendarService } from '@/lib/services/ClinicCalendarService';
import { DatabaseService } from '@/lib/services/DatabaseService';
import { signSession, encryptData } from '@/lib/security';
import { SettingsService } from '@/lib/services/SettingsService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');
  const returnedState = searchParams.get('state');

  const cookieStore = await cookies();
  const storedStateCookie = cookieStore.get('admin_oauth_state');
  
  if (storedStateCookie) {
    cookieStore.delete('admin_oauth_state');
  }

  if (error) {
    console.error('[Calendar Auth] Error from Google:', error);
    return NextResponse.redirect(new URL('/admin/login?error=google_auth_error', config.app.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL('/admin/login?error=missing_code', config.app.url));
  }

  if (!storedStateCookie || !storedStateCookie.value || storedStateCookie.value !== returnedState) {
    return NextResponse.redirect(new URL('/admin/login?error=invalid_state', config.app.url));
  }

  try {
    const tokens = await ClinicCalendarService.exchangeCodeForTokens(code);
    const profile = await ClinicCalendarService.getUserProfile(tokens.access_token as string);

    if (!profile.email || !profile.verified_email) {
      return NextResponse.redirect(new URL('/admin/login?error=unauthorized_google_account', config.app.url));
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    const admin = await DatabaseService.admins.findByEmail(normalizedEmail);
    
    if (!admin || !admin.is_active) {
      return NextResponse.redirect(new URL('/admin/login?error=unauthorized_google_account', config.app.url));
    }

    // Google Identity Verified & Authorized.
    
    // Save refresh token securely if a new one was provided
    if (tokens.refresh_token) {
      const encrypted = await encryptData(tokens.refresh_token as string);
      await SettingsService.updateSettings({ clinicGoogleRefreshToken: encrypted });
    }

    // Generate cryptographically signed session token
    const sessionId = crypto.randomUUID();
    const token = await signSession(JSON.stringify({
      user: admin.username,
      role: 'superadmin',
      sessionId: sessionId,
      sessionVersion: admin.session_version,
      exp: Date.now() + (config.session.maxAge * 1000)
    }));

    cookieStore.set({
      name: "admin_session",
      value: token,
      httpOnly: true,
      path: "/",
      secure: config.isProduction,
      sameSite: "lax",
      maxAge: config.session.maxAge,
    });

    return NextResponse.redirect(new URL('/admin', config.app.url));
  } catch (err) {
    console.error('[Calendar Auth] Exception:', err);
    return NextResponse.redirect(new URL('/admin/login?error=google_auth_failed', config.app.url));
  }
}
