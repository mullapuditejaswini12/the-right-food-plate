# Production Readiness Checklist

This document serves as the master checklist to verify before deploying the clinic management system to production.

## 1. Security & Authentication
- [x] Passwords are not stored in plaintext (using native Web Crypto API hashing).
- [x] Sessions use cryptographically signed HMAC HTTP-only cookies.
- [x] Admin routes (`/admin/*`) are protected by edge middleware.
- [x] Strict security headers (CSP, HSTS, X-Frame-Options) are configured in `next.config.ts`.
- [x] In-memory rate limiting stub created in middleware (ready to be swapped with Redis).

## 2. Environment Variables
- [x] `.env.example` created with all necessary production keys.
- [x] `src/lib/config.ts` handles fallback values safely to prevent runtime crashes.
- [x] Sensitive keys (e.g. `SESSION_SECRET`) are rotated for production.

## 3. Data Architecture
- [x] UI is completely decoupled from `db.json`.
- [x] Service Repository Layer (`BookingService`, `PatientService`, etc.) is fully implemented.
- [x] Input validation is enforced at the Service boundary.

## 4. SEO & Accessibility
- [x] `robots.txt` explicitly disallows crawling of the `/admin` dashboard.
- [x] `sitemap.xml` generated for search engines.
- [x] Production Open Graph metadata and Canonical URLs injected into `layout.tsx`.

## 5. Future API Integrations
- [ ] Email Service (Resend / SendGrid)
- [ ] WhatsApp Service (Twilio / Meta Graph)
- [ ] Payment Gateway (Razorpay / Stripe)
- [ ] Database Migration (PostgreSQL / Supabase)
