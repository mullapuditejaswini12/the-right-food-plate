import { NextResponse } from 'next/server';
import { GoogleOAuthService } from '@/lib/services/GoogleOAuthService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const redirectPath = searchParams.get('redirect') || '/';

  // State is used to prevent CSRF and remember where to redirect post-auth
  const state = Buffer.from(JSON.stringify({ redirectPath })).toString('base64');
  
  const authUrl = GoogleOAuthService.getAuthorizationUrl(state);
  return NextResponse.redirect(authUrl);
}
