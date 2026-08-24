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

import { DatabaseService } from "./services/DatabaseService";
import { Admin } from "./db";

/**
 * Compares a plaintext username & password against the admins table using PBKDF2.
 */
export async function verifyAdminCredentials(username: string, password: string): Promise<Admin | null> {
  if (!username || !password) return null;
  
  const admin = await DatabaseService.admins.findByUsername(username);
  if (!admin || !admin.password_hash || !admin.is_active) return null;
  
  const storedHash = admin.password_hash;
  if (!storedHash.includes(':')) {
    console.error("[SECURITY FATAL] Stored password hash is not in PBKDF2 format.");
    return null;
  }
  
  try {
    const [iterStr, saltHex, hashHex] = storedHash.split(':');
    const iterations = parseInt(iterStr, 10);
    
    const saltMatch = saltHex.match(/.{1,2}/g);
    if (!saltMatch) return null;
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
    return attemptHashHex === hashHex ? admin : null;
  } catch (err) {
    console.error("[SECURITY] Password verification error:", err);
    return null;
  }
}

/**
 * Creates a fast SHA-256 hash for reset tokens (to store in DB)
 */
export async function hashResetToken(token: string): Promise<string> {
  const data = encoder.encode(token);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}


/**
 * Derives a 256-bit AES-GCM key from the session secret for symmetric encryption.
 */
async function getEncryptionKey(): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(config.session.secret),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  
  return await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode("tejaswini-clinic-static-salt"),
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts a plaintext string (e.g., refresh token) using AES-GCM.
 * Format output: ivHex:cipherHex
 */
export async function encryptData(plaintext: string): Promise<string> {
  if (!plaintext) return "";
  const key = await getEncryptionKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plaintext)
  );
  
  const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
  const cipherHex = Array.from(new Uint8Array(encrypted)).map(b => b.toString(16).padStart(2, '0')).join('');
  
  return `${ivHex}:${cipherHex}`;
}

/**
 * Decrypts an AES-GCM encrypted string back to plaintext.
 */
export async function decryptData(encryptedStr: string): Promise<string | null> {
  if (!encryptedStr || !encryptedStr.includes(':')) return null;
  
  try {
    const [ivHex, cipherHex] = encryptedStr.split(':');
    
    const ivMatch = ivHex.match(/.{1,2}/g);
    const cipherMatch = cipherHex.match(/.{1,2}/g);
    if (!ivMatch || !cipherMatch) return null;
    
    const iv = new Uint8Array(ivMatch.map(byte => parseInt(byte, 16)));
    const ciphertext = new Uint8Array(cipherMatch.map(byte => parseInt(byte, 16)));
    
    const key = await getEncryptionKey();
    
    const decrypted = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    );
    
    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (err) {
    console.error("[SECURITY] Decryption error:", err);
    return null;
  }
}

