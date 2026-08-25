import { NextResponse } from 'next/server';
import { GoogleOAuthService } from '@/lib/services/GoogleOAuthService';
import { AuthService } from '@/lib/services/AuthService';
import { config } from '@/lib/config';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  let redirectPath = '/';
  
  const cookieStore = await cookies();
  const savedState = cookieStore.get('patient_oauth_state')?.value;
  
  if (!savedState || !state) {
    console.warn('[OAuth] Missing state or cookie');
    return NextResponse.redirect(new URL(`/?auth_error=missing_state`, config.app.url));
  }

  try {
    const decodedState = JSON.parse(Buffer.from(state, 'base64').toString('utf-8'));
    
    // CSRF Check
    if (decodedState.nonce !== savedState) {
      console.warn('[OAuth] State mismatch (CSRF attempt)');
      return NextResponse.redirect(new URL(`/?auth_error=invalid_state`, config.app.url));
    }
    
    // Open Redirect Prevention
    if (
      decodedState.redirectPath && 
      typeof decodedState.redirectPath === 'string' &&
      decodedState.redirectPath.startsWith('/') &&
      !decodedState.redirectPath.startsWith('//')
    ) {
      redirectPath = decodedState.redirectPath;
    }
  } catch {
    console.warn('[OAuth] Invalid state payload');
    return NextResponse.redirect(new URL(`/?auth_error=invalid_state`, config.app.url));
  }

  // Clear the state cookie after validation
  cookieStore.delete('patient_oauth_state');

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

    if (!profile.email || profile.verified_email !== true) {
      return NextResponse.redirect(new URL(`${redirectPath}?auth_error=unverified_email`, config.app.url));
    }

    // Sync Identity
    const { token, maxAge } = await AuthService.handleGoogleIdentity(profile);

    // Secure redirect post-auth
    const response = NextResponse.redirect(new URL(redirectPath, config.app.url));
    
    // Set the cookie on the response instead of using cookies().set() which fails in GET handlers
    response.cookies.set("user_session", token, {
      httpOnly: true,
      sameSite: "lax", // Lax for OAuth callback compatibility
      secure: config.isProduction,
      path: "/",
      maxAge: maxAge
    });

    return response;
  } catch (err) {
    console.error('[OAuth] Failed to authenticate user:', err);
    return NextResponse.redirect(new URL(`${redirectPath}?auth_error=failed`, config.app.url));
  }
}
