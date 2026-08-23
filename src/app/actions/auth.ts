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
  const isValid = await verifyAdminCredentials(username, password);
  
  if (isValid) {
    // Reset lockout counter on successful login
    resetLockout();

    // Generate a cryptographically signed session token
    const sessionId = crypto.randomUUID();
    const token = await signSession(JSON.stringify({
      user: username,
      role: 'superadmin',
      sessionId: sessionId,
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
  
  try {
    return JSON.parse(payloadStr);
  } catch (error) {
    cookieStore.delete("admin_session");
    redirect("/admin/login");
  }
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

