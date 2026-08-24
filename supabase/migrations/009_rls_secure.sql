-- =================================================================
-- Phase 5 — Security Lockdown Migration (Idempotent)
-- =================================================================
-- This migration drops all overly permissive 'anon' policies that
-- were granting public read/write access to the database.
-- It leaves RLS enabled on all tables, effectively denying all
-- access to the 'anon' and 'authenticated' roles.
-- The Next.js Server Actions bypass this via the 'service_role' key.
-- =================================================================

BEGIN;

DROP POLICY IF EXISTS "settings_select" ON "settings";
DROP POLICY IF EXISTS "settings_update" ON "settings";

DROP POLICY IF EXISTS "working_days_select" ON "working_days";
DROP POLICY IF EXISTS "working_days_insert" ON "working_days";
DROP POLICY IF EXISTS "working_days_update" ON "working_days";

DROP POLICY IF EXISTS "schedule_overrides_select" ON "schedule_overrides";
DROP POLICY IF EXISTS "schedule_overrides_insert" ON "schedule_overrides";
DROP POLICY IF EXISTS "schedule_overrides_update" ON "schedule_overrides";

DROP POLICY IF EXISTS "packages_select" ON "packages";

DROP POLICY IF EXISTS "patients_select" ON "patients";
DROP POLICY IF EXISTS "patients_insert" ON "patients";
DROP POLICY IF EXISTS "patients_update" ON "patients";

DROP POLICY IF EXISTS "appointments_select" ON "appointments";
DROP POLICY IF EXISTS "appointments_insert" ON "appointments";
DROP POLICY IF EXISTS "appointments_update" ON "appointments";

DROP POLICY IF EXISTS "measurements_select" ON "measurements";
DROP POLICY IF EXISTS "measurements_insert" ON "measurements";
DROP POLICY IF EXISTS "measurements_update" ON "measurements";
DROP POLICY IF EXISTS "measurements_delete" ON "measurements";

DROP POLICY IF EXISTS "consultation_notes_select" ON "consultation_notes";
DROP POLICY IF EXISTS "consultation_notes_insert" ON "consultation_notes";
DROP POLICY IF EXISTS "consultation_notes_update" ON "consultation_notes";

DROP POLICY IF EXISTS "recommendations_select" ON "recommendations";
DROP POLICY IF EXISTS "recommendations_insert" ON "recommendations";
DROP POLICY IF EXISTS "recommendations_update" ON "recommendations";

DROP POLICY IF EXISTS "lab_reports_select" ON "lab_reports";
DROP POLICY IF EXISTS "lab_reports_insert" ON "lab_reports";
DROP POLICY IF EXISTS "lab_reports_update" ON "lab_reports";

DROP POLICY IF EXISTS "diet_plans_select" ON "diet_plans";
DROP POLICY IF EXISTS "diet_plans_insert" ON "diet_plans";
DROP POLICY IF EXISTS "diet_plans_update" ON "diet_plans";

DROP POLICY IF EXISTS "timeline_events_select" ON "timeline_events";
DROP POLICY IF EXISTS "timeline_events_insert" ON "timeline_events";

DROP POLICY IF EXISTS "whatsapp_logs_select" ON "whatsapp_logs";
DROP POLICY IF EXISTS "whatsapp_logs_insert" ON "whatsapp_logs";

DROP POLICY IF EXISTS "audit_logs_select" ON "audit_logs";
DROP POLICY IF EXISTS "audit_logs_insert" ON "audit_logs";

DROP POLICY IF EXISTS "invoices_select" ON "invoices";
DROP POLICY IF EXISTS "invoices_insert" ON "invoices";
DROP POLICY IF EXISTS "invoices_update" ON "invoices";

DROP POLICY IF EXISTS "admins_select" ON "admins";

DROP POLICY IF EXISTS "calendar_events_select" ON "calendar_events";
DROP POLICY IF EXISTS "calendar_events_insert" ON "calendar_events";
DROP POLICY IF EXISTS "calendar_events_update" ON "calendar_events";
DROP POLICY IF EXISTS "calendar_events_delete" ON "calendar_events";

DROP POLICY IF EXISTS "email_logs_select" ON "email_logs";
DROP POLICY IF EXISTS "email_logs_insert" ON "email_logs";

DROP POLICY IF EXISTS "payments_select" ON "payments";
DROP POLICY IF EXISTS "payments_insert" ON "payments";
DROP POLICY IF EXISTS "payments_update" ON "payments";

COMMIT;
