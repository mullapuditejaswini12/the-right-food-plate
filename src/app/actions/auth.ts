"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminCredentials, signSession, verifySession } from "@/lib/security";
import { config } from "@/lib/config";

import { checkLockout, recordFailedAttempt, resetLockout } from "@/lib/lockout";

export async function loginAction(username?: string, password?: string) {
  // Check lockout status BEFORE any validation
  const lockoutStatus = checkLockout();
  if (lockoutStatus.locked) {
    return { success: false, error: lockoutStatus.message };
  }

  // Validate input
  if (!username || typeof username !== 'string' || !password || typeof password !== 'string') {
    recordFailedAttempt();
    return { success: false, error: "Invalid credentials" };
  }

  // Securely verify password hash
  const admin = await verifyAdminCredentials(username, password);
  
  if (admin) {
    // Reset lockout counter on successful login
    resetLockout();

    // Generate a cryptographically signed session token
    const sessionId = crypto.randomUUID();
    const token = await signSession(JSON.stringify({
      user: username,
      role: 'superadmin',
      sessionId: sessionId,
      sessionVersion: admin.session_version,
      exp: Date.now() + (config.session.maxAge * 1000)
    }));

    const cookieStore = await cookies();
    cookieStore.set({
      name: "admin_session",
      value: token,
      httpOnly: true,
      path: "/",
      secure: config.isProduction,
      sameSite: "lax",
      maxAge: config.session.maxAge,
    });
    
    // Log auth success
    console.log(`[AUTH] Admin login successful at ${new Date().toISOString()}`);
    return { success: true };
  }
  
  // Log auth failure and record attempt
  recordFailedAttempt();
  
  // Check if this attempt triggered a lockout
  const newLockoutStatus = checkLockout();
  if (newLockoutStatus.locked) {
    return { success: false, error: newLockoutStatus.message };
  }
  
  console.warn(`[AUTH] Failed login attempt at ${new Date().toISOString()}`);
  return { success: false, error: "Invalid credentials" };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  console.log(`[AUTH] Admin logout at ${new Date().toISOString()}`);
  redirect("/admin/login");
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;
  if (!token) {
    redirect("/admin/login");
  }
  
  const payloadStr = await verifySession(token);
  if (!payloadStr) {
    cookieStore.delete("admin_session");
    redirect("/admin/login");
  }
  
  let payload;
  try {
    payload = JSON.parse(payloadStr);
  } catch (error) {
    cookieStore.delete("admin_session");
    redirect("/admin/login");
  }

  // Verify session version against the database to enforce global invalidation
  if (payload && payload.user) {
    const { DatabaseService } = await import('@/lib/services/DatabaseService');
    const admin = await DatabaseService.admins.findByUsername(payload.user);
    
    if (!admin || !admin.is_active || admin.session_version > (payload.sessionVersion || 0)) {
      cookieStore.delete("admin_session");
      redirect("/admin/login");
    }
  }
  
  return payload;
}

// ==========================================
// PATIENT AUTHENTICATION ACTIONS
// ==========================================

export async function getUserSessionAction() {
  const { AuthService } = await import("@/lib/services/AuthService");
  const session = await AuthService.getSession();
  return session;
}

export async function getUserPatientAction() {
  const { AuthService } = await import("@/lib/services/AuthService");
  const { PatientService } = await import("@/lib/services/PatientService");
  
  const session = await AuthService.getSession();
  if (!session || !session.patientId) return null;
  
  return await PatientService.getPatientById(session.patientId);
}

export async function logoutUserAction() {
  const { AuthService } = await import("@/lib/services/AuthService");
  await AuthService.clearSession();
}

// ==========================================
// ADMIN PASSWORD MANAGEMENT
// ==========================================

export async function forgotPasswordAction(email: string) {
  // Rate limiting / lockout protection
  const lockoutStatus = checkLockout();
  if (lockoutStatus.locked) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  if (!email || !email.includes('@')) {
    recordFailedAttempt();
    return { success: false, error: "Invalid email" };
  }

  const { DatabaseService } = await import("@/lib/services/DatabaseService");
  const admin = await DatabaseService.admins.findByEmail(email);

  if (admin && admin.is_active) {
    // Generate secure random token
    const tokenBuffer = new Uint8Array(32);
    crypto.getRandomValues(tokenBuffer);
    const plaintextToken = Array.from(tokenBuffer).map(b => b.toString(16).padStart(2, '0')).join('');

    // Hash token for database
    const { hashResetToken } = await import("@/lib/security");
    const tokenHash = await hashResetToken(plaintextToken);

    // Expiration: 15 minutes
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await DatabaseService.admins.update(admin.id, {
      reset_token_hash: tokenHash,
      reset_token_expires_at: expiresAt
    });

    // Send email
    const { GmailService } = await import("@/lib/services/GmailService");
    const resetUrl = `${config.app.url}/admin/reset-password?token=${plaintextToken}&email=${encodeURIComponent(email)}`;
    await GmailService.sendAdminPasswordReset(email, resetUrl);
  } else {
    // Record failed attempt to deter enumeration/brute force
    recordFailedAttempt();
  }

  // Always return generic response
  return { success: true, message: "If an account exists for that email, a password reset link has been sent." };
}

export async function resetPasswordAction(token: string, email: string, newPassword: string) {
  const lockoutStatus = checkLockout();
  if (lockoutStatus.locked) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  if (!token || !email || !newPassword || newPassword.length < 8) {
    recordFailedAttempt();
    return { success: false, error: "Invalid request or password too short" };
  }

  const { DatabaseService } = await import("@/lib/services/DatabaseService");
  const { hashResetToken, hashPasswordPBKDF2 } = await import("@/lib/security");

  const tokenHash = await hashResetToken(token);
  const admin = await DatabaseService.admins.findByResetToken(tokenHash);

  if (!admin || !admin.is_active || admin.email !== email) {
    recordFailedAttempt();
    return { success: false, error: "Invalid or expired reset token" };
  }

  if (admin.reset_token_expires_at && new Date(admin.reset_token_expires_at).getTime() < Date.now()) {
    recordFailedAttempt();
    return { success: false, error: "Reset token has expired" };
  }

  const newHash = await hashPasswordPBKDF2(newPassword);

  await DatabaseService.admins.update(admin.id, {
    password_hash: newHash,
    reset_token_hash: null,
    reset_token_expires_at: null,
    session_version: (admin.session_version || 1) + 1
  });

  return { success: true };
}

export async function changePasswordAction(currentPassword: string, newPassword: string) {
  const payload = await requireAdmin();
  if (!payload || !payload.user) {
    return { success: false, error: "Unauthorized" };
  }

  const lockoutStatus = checkLockout();
  if (lockoutStatus.locked) {
    return { success: false, error: "Too many requests. Please try again later." };
  }

  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return { success: false, error: "Invalid password requirements" };
  }

  // Verify current password
  const admin = await verifyAdminCredentials(payload.user, currentPassword);
  if (!admin) {
    recordFailedAttempt();
    return { success: false, error: "Incorrect current password" };
  }

  const { DatabaseService } = await import("@/lib/services/DatabaseService");
  const { hashPasswordPBKDF2 } = await import("@/lib/security");

  const newHash = await hashPasswordPBKDF2(newPassword);
  const newSessionVersion = (admin.session_version || 1) + 1;

  await DatabaseService.admins.update(admin.id, {
    password_hash: newHash,
    session_version: newSessionVersion
  });

  // Re-sign current session to avoid logging the user out of the current device
  const sessionId = crypto.randomUUID();
  const token = await signSession(JSON.stringify({
    user: admin.username,
    role: 'superadmin',
    sessionId: sessionId,
    sessionVersion: newSessionVersion,
    exp: Date.now() + (config.session.maxAge * 1000)
  }));

  const cookieStore = await cookies();
  cookieStore.set({
    name: "admin_session",
    value: token,
    httpOnly: true,
    path: "/",
    secure: config.isProduction,
    sameSite: "lax",
    maxAge: config.session.maxAge,
  });

  return { success: true };
}

