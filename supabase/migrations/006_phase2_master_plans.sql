-- =================================================================
-- Phase 2 — Master Consultation Plans + Manual Payment + Clinical Invoice
-- =================================================================
-- This migration:
-- 1. Extends the `packages` table with Phase 2 fields
-- 2. Extends the `invoices` table with invoice_number, payment linkage
-- 3. Extends the `payments` table with idempotency_key
-- 4. Seeds/upserts the four master consultation plans
--
-- IDEMPOTENT: Uses IF NOT EXISTS and ON CONFLICT for safe re-runs.
-- =================================================================

BEGIN;

-- -----------------------------------------------------------------
-- 1. Extend `packages` table
-- -----------------------------------------------------------------
ALTER TABLE "packages" ADD COLUMN IF NOT EXISTS "slug" TEXT;
ALTER TABLE "packages" ADD COLUMN IF NOT EXISTS "requires_initial_consultation" BOOLEAN DEFAULT false;
ALTER TABLE "packages" ADD COLUMN IF NOT EXISTS "duration_label" TEXT;
ALTER TABLE "packages" ADD COLUMN IF NOT EXISTS "currency" TEXT DEFAULT 'INR';

-- Add unique constraint on slug (idempotent via DO block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'packages_slug_unique'
  ) THEN
    ALTER TABLE "packages" ADD CONSTRAINT "packages_slug_unique" UNIQUE ("slug");
  END IF;
END $$;

-- -----------------------------------------------------------------
-- 2. Extend `invoices` table
-- -----------------------------------------------------------------
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "invoice_number" TEXT;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "payment_id" TEXT;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "plan_id" TEXT;
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "payment_method" TEXT;

-- Add unique constraint on invoice_number (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'invoices_invoice_number_unique'
  ) THEN
    ALTER TABLE "invoices" ADD CONSTRAINT "invoices_invoice_number_unique" UNIQUE ("invoice_number");
  END IF;
END $$;

-- -----------------------------------------------------------------
-- 3. Extend `payments` table
-- -----------------------------------------------------------------
ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "idempotency_key" TEXT;

-- Add unique constraint on idempotency_key (idempotent)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_idempotency_key_unique'
  ) THEN
    ALTER TABLE "payments" ADD CONSTRAINT "payments_idempotency_key_unique" UNIQUE ("idempotency_key");
  END IF;
END $$;

-- -----------------------------------------------------------------
-- 4. Seed/upsert the four master consultation plans
-- -----------------------------------------------------------------
-- Use the existing fixed UUIDs from config.ts for consistency.
-- ON CONFLICT on id: update name, slug, price, and new fields.

INSERT INTO "packages" (
  "id", "name", "slug", "description", "price",
  "duration_minutes", "duration_label", "consultation_type",
  "requires_initial_consultation", "currency",
  "is_active", "display_order",
  "created_at", "updated_at"
) VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    'Basic Consultation',
    'basic-consultation',
    'Perfect for first-time consultations.',
    499,
    45,
    'One-time',
    'General',
    false,
    'INR',
    true,
    1,
    NOW(),
    NOW()
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    'Weekly Consultation',
    'weekly-consultation',
    'Structured weekly nutrition follow-up.',
    699,
    30,
    'Per Week',
    'Follow-up',
    false,
    'INR',
    true,
    2,
    NOW(),
    NOW()
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    'Recommended Plan',
    'recommended-plan',
    'Personalized plan recommended after Basic Consultation.',
    799,
    60,
    'Custom',
    'Personalized',
    true,
    'INR',
    true,
    3,
    NOW(),
    NOW()
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    'Monthly Consultation',
    'monthly-consultation',
    'Comprehensive monthly transformation program.',
    1999,
    60,
    'Per Month',
    'Program',
    false,
    'INR',
    true,
    4,
    NOW(),
    NOW()
  )
ON CONFLICT ("id") DO UPDATE SET
  "name" = EXCLUDED."name",
  "slug" = EXCLUDED."slug",
  "description" = EXCLUDED."description",
  "price" = EXCLUDED."price",
  "duration_minutes" = EXCLUDED."duration_minutes",
  "duration_label" = EXCLUDED."duration_label",
  "consultation_type" = EXCLUDED."consultation_type",
  "requires_initial_consultation" = EXCLUDED."requires_initial_consultation",
  "currency" = EXCLUDED."currency",
  "is_active" = EXCLUDED."is_active",
  "display_order" = EXCLUDED."display_order",
  "updated_at" = NOW();

-- Soft-delete any other active packages that are NOT in the four master plans
-- (preserves data, just marks inactive)
UPDATE "packages"
SET "is_active" = false, "updated_at" = NOW()
WHERE "id" NOT IN (
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '33333333-3333-3333-3333-333333333333',
  '44444444-4444-4444-4444-444444444444'
)
AND "is_active" = true;

COMMIT;
