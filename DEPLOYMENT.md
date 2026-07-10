# Deployment Guide

The application is built on Next.js 15 with App Router and is fully optimized for edge deployments (e.g., Vercel, Cloudflare Pages).

## 1. Hosting Provider
**Recommended:** Vercel
Vercel is the native platform for Next.js and will automatically optimize the Edge Middleware used for our security protocols.

## 2. Deployment Steps
1. Push the code to a private GitHub repository.
2. Link the repository to a new project in the Vercel dashboard.
3. In the Vercel Project Settings > Environment Variables, copy all variables from `.env.example` and fill in the production secrets.
4. **Important:** Ensure `SESSION_SECRET` is a newly generated 64-character random string (e.g., `openssl rand -hex 32`).
5. Deploy the `main` branch.

## 3. Post-Deployment Checks
- Navigate to `/admin/login`.
- Verify the login functions with the production credentials.
- Inspect the browser devtools to ensure the `admin_session` cookie is marked as `Secure` and `HttpOnly`.
- Verify that `https://tejaswini-dietitian.com/robots.txt` is accessible and disallows `/admin/`.
