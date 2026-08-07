import type { NextConfig } from "next";

function validateEnvironment() {
  const missing = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!process.env.SESSION_SECRET) missing.push('SESSION_SECRET');
  if (!process.env.ADMIN_USERNAME) missing.push('ADMIN_USERNAME');
  if (!process.env.ADMIN_PASSWORD_HASH) missing.push('ADMIN_PASSWORD_HASH');
  
  // Group B - Feature-Specific (Razorpay)
  // Only validate if Razorpay is actively being configured
  if (process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_SECRET) {
    if (!process.env.RAZORPAY_KEY_ID) missing.push('RAZORPAY_KEY_ID');
    if (!process.env.RAZORPAY_KEY_SECRET) missing.push('RAZORPAY_KEY_SECRET');
  }

  if (missing.length > 0 && process.env.NODE_ENV !== 'test') {
    // Only throw if we are actually starting up Next.js properly
    // but allow bypass if specifically running build bypass? 
    // Wait, the user asked to fail fast on startup.
    // If it's `npm run build`, we might need these vars to build if they are used statically. 
    // In production builds on Vercel, env vars are present.
    // But for local build without .env, it might fail. That's actually correct!
    console.error(`[SECURITY FATAL] Missing critical environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

// Ignore during pure TS check or linting, but run for build/dev/start
if (process.env.npm_lifecycle_event === 'build' || process.env.npm_lifecycle_event === 'dev' || process.env.npm_lifecycle_event === 'start') {
  validateEnvironment();
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self' https:;"
          }
        ]
      }
    ];
  }
};

export default nextConfig;
