-- Phase 4B.2 Marketing Analytics Migration
-- Adding columns for Lead Source and UTM persistence

-- This migration is idempotent (uses IF NOT EXISTS).
-- It does not modify existing constraints or indexes.

-- 1. patients table
ALTER TABLE "patients" ADD COLUMN IF NOT EXISTS "first_lead_source" TEXT;
ALTER TABLE "patients" ADD COLUMN IF NOT EXISTS "latest_lead_source" TEXT;

-- 2. appointments table
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "lead_source" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "utm_source" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "utm_medium" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "utm_campaign" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "utm_content" TEXT;

/*
ROLLBACK INSTRUCTIONS:
If this migration needs to be reversed, run the following SQL:

ALTER TABLE "patients" DROP COLUMN IF EXISTS "first_lead_source";
ALTER TABLE "patients" DROP COLUMN IF EXISTS "latest_lead_source";

ALTER TABLE "appointments" DROP COLUMN IF EXISTS "lead_source";
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "utm_source";
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "utm_medium";
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "utm_campaign";
ALTER TABLE "appointments" DROP COLUMN IF EXISTS "utm_content";
*/
