import { config } from "./config";

/**
 * Validates critical environment variables.
 * Designed to fail-fast during server startup (or first request) if any 
 * required security configuration is missing or falls back to unsafe defaults.
 */
export function validateEnvironment() {
  if (typeof window !== 'undefined') {
    return; // Only run on server
  }

  // Bypass validation during Next.js build phase
  if (process.env.npm_lifecycle_event === 'build' || process.env.NEXT_PHASE === 'phase-production-build') {
    return;
  }

  const missing: string[] = [];

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  
  if (!process.env.SESSION_SECRET) missing.push('SESSION_SECRET');
  
  // Group B - Feature-Specific (Cashfree)
  // Only validate if Cashfree is actively being configured
  if (process.env.CASHFREE_APP_ID || process.env.CASHFREE_SECRET_KEY) {
    if (!process.env.CASHFREE_APP_ID) missing.push('CASHFREE_APP_ID');
    if (!process.env.CASHFREE_SECRET_KEY) missing.push('CASHFREE_SECRET_KEY');
  }



  if (missing.length > 0) {
    throw new Error(`[SECURITY FATAL] Missing critical environment variables: ${missing.join(', ')}. The application will not start with insecure fallbacks.`);
  }

  // Fallback has been removed. Missing secrets will trigger the 'missing' error above.
}

// Automatically invoke on module evaluation on the server
validateEnvironment();
