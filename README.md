# The Right Food Plate — Clinical Dietitian Website

Public portfolio and enquiry website for **Dt. M. Tejaswini (Clinical Dietitian)** built with Next.js (App Router), TypeScript, Tailwind CSS v4, and Framer Motion.

## Local Development

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Configure environment variables in `.env.local` (never commit `.env.local` to Git):
   - `RESEND_API_KEY` — Server-side Resend API key for enquiry email delivery.
   - `CONTACT_EMAIL` — Destination inbox for enquiry submissions (`mullapuditejaswini12@gmail.com`).
   - `RESEND_SENDER_EMAIL` — Verified Resend domain sender address (`enquiries@therightfoodplate.in`).
   - `RESEND_SENDER_NAME` — Sender display name (`The Right Food Plate`).
   - `NEXT_PUBLIC_APP_URL` — Public site URL (`http://localhost:3000` locally).
3. Start the development server:
   ```bash
   npm run dev
   ```

## Email Delivery & WhatsApp Integration

- **Enquiry API (`src/app/api/enquiry/route.ts`):** Validates, sanitizes, and rate-limits submissions before sending emails via Resend (`https://api.resend.com/emails`) from `The Right Food Plate <enquiries@therightfoodplate.in>` to `CONTACT_EMAIL`.
- **Graceful Fallback:** If `RESEND_API_KEY` is missing or Resend fails, the API returns an error with `whatsappFallback: true` and the modal keeps the **Send via WhatsApp** option (`https://wa.me/919030938066`) with the visitor's details prefilled.
- **Centralized Contact Info (`src/lib/config.ts`):** Stores official clinic contact email (`mullapuditejaswini12@gmail.com`), phone (`+91 9030938066`), and WhatsApp number (`+91 9030938066`).

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Create production build
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint checks
