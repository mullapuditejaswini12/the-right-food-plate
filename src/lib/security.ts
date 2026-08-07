/**
 * Security Module
 * 
 * Provides native cryptography using Web Crypto API (SubtleCrypto).
 * Compatible with Next.js Edge runtime (Middleware).
 * Zero external dependencies (No bcrypt, jsonwebtoken, etc).
 */

import { config } from "./config";

const encoder = new TextEncoder();

/**
 * Generates an HMAC SHA-256 CryptoKey from the session secret.
 */
async function getHmacKey(): Promise<CryptoKey> {
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(config.session.secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Creates a cryptographically signed session cookie value.
 * Format: base64(payload).base64(signature)
 */
export async function signSession(payload: string): Promise<string> {
  const key = await getHmacKey();
  const data = encoder.encode(payload);
  
  const signature = await crypto.subtle.sign("HMAC", key, data);
  const sigBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)));
  
  return `${btoa(payload)}.${sigBase64}`;
}

/**
 * Verifies a cryptographically signed session cookie value.
 * Returns the parsed payload if valid, otherwise null.
 */
export async function verifySession(token: string): Promise<string | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    
    const [payloadBase64, sigBase64] = parts;
    const payload = atob(payloadBase64);
    
    const key = await getHmacKey();
    const data = encoder.encode(payload);
    
    const sigBytes = Uint8Array.from(atob(sigBase64), c => c.charCodeAt(0));
    
    const isValid = await crypto.subtle.verify("HMAC", key, sigBytes, data);
    
    if (isValid) {
      // Check expiration if payload contains JSON with exp
      try {
        const parsed = JSON.parse(payload);
        if (parsed.exp && Date.now() > parsed.exp) {
          return null; // Session expired
        }
      } catch {
        // Not a JSON payload, just return it
      }
      return payload;
    }
    return null;
  } catch {
    return null; // Malformed token
  }
}

/**
 * Hashes a plaintext password using PBKDF2 (Native Edge compatible).
 * Format output: iterations:saltHex:hashHex
 */
export async function hashPasswordPBKDF2(password: string): Promise<string> {
  const iterations = 100000;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: iterations,
      hash: "SHA-256"
    },
    keyMaterial,
    256
  );
  
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
  const hashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, '0')).join('');
  
  return `${iterations}:${saltHex}:${hashHex}`;
}

/**
 * Compares a plaintext username & password against stored env configurations using PBKDF2.
 */
export async function verifyAdminCredentials(username: string, password: string): Promise<boolean> {
  if (!username || !password) return false;
  
  // Fail fast if env variables are empty or corrupted
  if (!config.admin.username || !config.admin.passwordHash) return false;
  if (username !== config.admin.username) return false;
  
  const storedHash = config.admin.passwordHash;
  if (!storedHash.includes(':')) {
    console.error("[SECURITY FATAL] Stored password hash is not in PBKDF2 format (iterations:saltHex:hashHex).");
    return false;
  }
  
  try {
    const [iterStr, saltHex, hashHex] = storedHash.split(':');
    const iterations = parseInt(iterStr, 10);
    
    const saltMatch = saltHex.match(/.{1,2}/g);
    if (!saltMatch) return false;
    const salt = new Uint8Array(saltMatch.map(byte => parseInt(byte, 16)));
    
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      encoder.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: salt,
        iterations: iterations,
        hash: "SHA-256"
      },
      keyMaterial,
      256
    );
    
    const attemptHashHex = Array.from(new Uint8Array(derivedBits)).map(b => b.toString(16).padStart(2, '0')).join('');
    return attemptHashHex === hashHex;
  } catch (err) {
    console.error("[SECURITY] Password verification error:", err);
    return false;
  }
}
