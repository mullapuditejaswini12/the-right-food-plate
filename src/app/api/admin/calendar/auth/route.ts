import { NextResponse } from 'next/server';
import { ClinicCalendarService } from '@/lib/services/ClinicCalendarService';
import { cookies } from 'next/headers';
import { config } from '@/lib/config';

export async function GET(request: Request) {
  // Generate random state for CSRF protection
  const stateBuffer = new Uint8Array(32);
  crypto.getRandomValues(stateBuffer);
  const state = Array.from(stateBuffer).map(b => b.toString(16).padStart(2, '0')).join('');

  const cookieStore = await cookies();
  cookieStore.set({
    name: "admin_oauth_state",
    value: state,
    httpOnly: true,
    path: "/",
    secure: config.isProduction,
    sameSite: "lax",
    maxAge: 10 * 60, // 10 minutes
  });

  const authUrl = ClinicCalendarService.getAuthorizationUrl(state);
  return NextResponse.redirect(authUrl);
}
