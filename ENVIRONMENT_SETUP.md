# Environment Setup

This document outlines how to set up the local development environment.

## Prerequisites
- Node.js (v18 or higher)
- npm or pnpm

## Local Setup
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Configuration File
All environment variables are strictly typed and loaded via `src/lib/config.ts`. If you add a new environment variable in the future (e.g., for Stripe), you **must** expose it through `config.ts` rather than calling `process.env.STRIPE_KEY` directly in your code. This ensures fallback safety.
