"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminPassword, signSession } from "@/lib/security";
import { config } from "@/lib/config";

export async function loginAction(password: string) {
  // Validate input
  if (!password || typeof password !== 'string') {
    return { success: false, error: "Invalid password format" };
  }

  // Securely verify password hash
  const isValid = await verifyAdminPassword(password);
  
  if (isValid) {
    // Generate a cryptographically signed session token
    const token = await signSession(JSON.stringify({
      user: 'admin',
      role: 'superadmin',
      exp: Date.now() + (config.session.maxAge * 1000)
    }));

    const cookieStore = await cookies();
    cookieStore.set({
      name: "admin_session",
      value: token,
      httpOnly: true,
      path: "/",
      secure: config.isProduction,
      sameSite: "strict",
      maxAge: config.session.maxAge,
    });
    
    // Log auth success
    console.log(`[AUTH] Admin login successful at ${new Date().toISOString()}`);
    return { success: true };
  }
  
  // Log auth failure
  console.warn(`[AUTH] Failed login attempt at ${new Date().toISOString()}`);
  return { success: false, error: "Invalid credentials" };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  console.log(`[AUTH] Admin logout at ${new Date().toISOString()}`);
  redirect("/admin/login");
}
