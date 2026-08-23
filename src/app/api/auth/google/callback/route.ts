import { NextResponse } from 'next/server';
import { GoogleOAuthService } from '@/lib/services/GoogleOAuthService';
import { AuthService } from '@/lib/services/AuthService';
import { config } from '@/lib/config';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  let redirectPath = '/';
  if (state) {
    try {
      const decodedState = JSON.parse(Buffer.from(state, 'base64').toString('utf-8'));
      if (decodedState.redirectPath) redirectPath = decodedState.redirectPath;
    } catch {
      // Ignore malformed state
    }
  }

  if (error) {
    console.warn('[OAuth] User cancelled or error occurred:', error);
    return NextResponse.redirect(new URL(`${redirectPath}?auth_error=cancelled`, config.app.url));
  }

  if (!code) {
    return NextResponse.redirect(new URL(`${redirectPath}?auth_error=missing_code`, config.app.url));
  }

  try {
    const tokens = await GoogleOAuthService.getTokens(code);
    const profile = await GoogleOAuthService.getUserProfile(tokens.access_token);

    // Sync Identity
    await AuthService.handleGoogleIdentity(profile);

    // Secure redirect post-auth
    return NextResponse.redirect(new URL(redirectPath, config.app.url));
  } catch (err) {
    console.error('[OAuth] Failed to authenticate user:', err);
    return NextResponse.redirect(new URL(`${redirectPath}?auth_error=failed`, config.app.url));
  }
}
