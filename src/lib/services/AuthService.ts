import { cookies } from "next/headers";
import { signSession, verifySession } from "../security";
import { UsersRepository } from "../repositories/UsersRepository";
import { config } from "../config";

export interface UserSessionPayload {
  userId: string;
  patientId?: string;
  role: string;
  email: string;
  exp: number;
}

export class AuthService {
  private static repo = new UsersRepository();
  
  static async getSession(): Promise<UserSessionPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("user_session")?.value;
    if (!token) return null;
    
    const payloadStr = await verifySession(token);
    if (!payloadStr) return null;
    
    try {
      const payload = JSON.parse(payloadStr) as UserSessionPayload;
      // Double check expiration safely
      if (Date.now() > payload.exp) return null;
      return payload;
    } catch {
      return null;
    }
  }

  static async clearSession(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.delete("user_session");
  }

  static async setSession(userId: string, email: string, role: string, patientId?: string): Promise<void> {
    const payload: UserSessionPayload = {
      userId,
      email,
      role,
      patientId,
      exp: Date.now() + (config.session.maxAge * 1000)
    };
    
    const token = await signSession(JSON.stringify(payload));
    const cookieStore = await cookies();
    
    cookieStore.set({
      name: "user_session",
      value: token,
      httpOnly: true,
      path: "/",
      secure: config.isProduction,
      sameSite: "lax", // Lax for OAuth callback compatibility
      maxAge: config.session.maxAge,
    });
  }

  /**
   * Securely authenticates or registers a user via Google OAuth profile.
   * Ensures idempotency: No duplicate users are created.
   * Linking to Patient must be handled explicitly later if not present.
   */
  static async handleGoogleIdentity(profile: { id: string, email: string, name: string, picture: string }) {
    let user = await this.repo.findByGoogleId(profile.id);
    
    // Fallback: match by verified email if Google ID not found
    if (!user) {
      user = await this.repo.findByEmail(profile.email);
      if (user) {
        // Link existing user to this Google ID
        user = await this.repo.update(user.id, { 
          google_id: profile.id, 
          full_name: profile.name,
          avatar_url: profile.picture
        });
      }
    }

    if (!user) {
      // First time Google User
      user = await this.repo.create({
        email: profile.email,
        google_id: profile.id,
        full_name: profile.name,
        avatar_url: profile.picture,
        role: 'patient',
      });
    }

    await this.setSession(user.id, user.email, user.role, user.patient_id);
    return user;
  }
}
