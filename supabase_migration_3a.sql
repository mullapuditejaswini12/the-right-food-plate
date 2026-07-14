-- Phase 3.3 Checkpoint 3A Database Schema Migration
-- Adding missing columns to match Repository Layer expectations

-- 1. schedule_overrides
ALTER TABLE "schedule_overrides" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 2. consultation_notes
ALTER TABLE "consultation_notes" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 3. recommendations
ALTER TABLE "recommendations" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 4. lab_reports
ALTER TABLE "lab_reports" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 5. diet_plans
ALTER TABLE "diet_plans" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 6. invoices
ALTER TABLE "invoices" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP WITH TIME ZONE;

-- 7. audit_logs
ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "timestamp" TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "entity_type" TEXT;
ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "entity_id" TEXT;
ALTER TABLE "audit_logs" ADD COLUMN IF NOT EXISTS "author" TEXT;

-- 8. appointments
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "package_name" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "package_price" NUMERIC;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "consultation_type" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "invoice_status" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "transaction_id" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "meeting_link" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "booking_id" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "invoice_number" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "receipt_number" TEXT;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "email_confirmation_sent" BOOLEAN DEFAULT FALSE;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "whatsapp_confirmation_sent" BOOLEAN DEFAULT FALSE;
ALTER TABLE "appointments" ADD COLUMN IF NOT EXISTS "calendar_invite_sent" BOOLEAN DEFAULT FALSE;
