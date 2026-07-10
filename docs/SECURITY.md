# Security Architecture

## Session Security
The application uses **zero external dependencies** for session management. Instead of relying on bloated libraries like `jsonwebtoken`, it leverages the native Web Crypto API (`SubtleCrypto`) to generate an HMAC SHA-256 signature.

1. **Authentication:** When an admin logs in, a JSON payload is signed.
2. **Cookie Storage:** The resulting token is stored in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie.
3. **Validation:** Next.js Edge Middleware intercepts all requests to `/admin`, reads the cookie, and re-computes the HMAC signature to ensure the payload hasn't been forged.

## HTTP Security Headers
The application enforces strict security policies via `next.config.ts`:
- **Strict-Transport-Security (HSTS):** Enforces HTTPS globally.
- **X-Frame-Options (SAMEORIGIN):** Prevents Clickjacking attacks.
- **X-XSS-Protection:** Blocks cross-site scripting natively.
- **X-Content-Type-Options (nosniff):** Prevents MIME-type sniffing.

## Data Layer Security
By abstracting data access into a Service Layer (`src/lib/services`), we ensure that raw database structures are never exposed to the client. The Service Layer is responsible for sanitizing all inputs (e.g. `trim()`, `toLowerCase()`) before interacting with the database.
