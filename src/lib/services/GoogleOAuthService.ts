import { config } from '../config';

export interface GoogleOAuthTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
  token_type: string;
  id_token: string;
}

export interface GoogleUserProfile {
  id: string;
  email: string;
  verified_email: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  locale: string;
}

/**
 * Service for handling Google OAuth (Patient Identity ONLY).
 * Scopes are strictly limited to openid, email, and profile.
 */
export class GoogleOAuthService {
  private static get clientId() {
    return process.env.GOOGLE_CLIENT_ID || '';
  }

  private static get clientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET || '';
  }

  private static get redirectUri() {
    return `${config.app.url}/api/auth/google/callback`;
  }

  /**
   * Generates the authorization URL to redirect patients to Google.
   */
  static getAuthorizationUrl(state: string): string {
    const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const options = new URLSearchParams({
      redirect_uri: this.redirectUri,
      client_id: this.clientId,
      access_type: 'offline', // Request a refresh token just in case
      response_type: 'code',
      prompt: 'consent',
      scope: 'openid email profile',
      state: state
    });

    return `${rootUrl}?${options.toString()}`;
  }

  /**
   * Exchanges the OAuth authorization code for access and ID tokens.
   */
  static async getTokens(code: string): Promise<GoogleOAuthTokenResponse> {
    const url = 'https://oauth2.googleapis.com/token';
    const values = new URLSearchParams({
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: values.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[GoogleOAuthService] Failed to exchange token:', errorText);
      throw new Error('Failed to exchange Google OAuth code for tokens.');
    }

    return response.json();
  }

  /**
   * Retrieves the user's profile information using the access token.
   */
  static async getUserProfile(accessToken: string): Promise<GoogleUserProfile> {
    const response = await fetch(`https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${accessToken}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[GoogleOAuthService] Failed to get user profile:', errorText);
      throw new Error('Failed to retrieve Google user profile.');
    }

    return response.json();
  }
}
