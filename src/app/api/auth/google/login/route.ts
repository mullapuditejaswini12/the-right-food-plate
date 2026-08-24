import { NextResponse } from 'next/server';
import { GoogleOAuthService } from '@/lib/services/GoogleOAuthService';
import { cookies } from 'next/headers';
import { config } from '@/lib/config';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirectPath = searchParams.get('redirect') || '/';

  // Generate random state for CSRF protection
  const stateBuffer = new Uint8Array(32);
  crypto.getRandomValues(stateBuffer);
  const nonce = Array.from(stateBuffer).map(b => b.toString(16).padStart(2, '0')).join('');

  const cookieStore = await cookies();
  cookieStore.set({
    name: "patient_oauth_state",
    value: nonce,
    httpOnly: true,
    path: "/api/auth/google",
    secure: config.isProduction,
    sameSite: "lax",
    maxAge: 10 * 60, // 10 minutes
  });

  // State is used to prevent CSRF and remember where to redirect post-auth
  const statePayload = Buffer.from(JSON.stringify({ nonce, redirectPath })).toString('base64');
  
  const authUrl = GoogleOAuthService.getAuthorizationUrl(statePayload);
  return NextResponse.redirect(authUrl);
}
