-- =================================================================
-- Phase 3.3 — Repository Layer RLS Policy Migration (Idempotent)
-- =================================================================
-- Every table has RLS enabled but zero policies exist.
-- The anon client receives empty arrays for all queries.
-- This migration creates the minimum required policies per table
-- based on the exact operations found in each Repository file.
--
-- IDEMPOTENT: Each CREATE POLICY is preceded by DROP POLICY IF EXISTS
-- so this migration can be safely re-run during development.
--
-- ATOMIC: Wrapped in BEGIN/COMMIT transaction block.
-- =================================================================

BEGIN;

-- -----------------------------------------------------------------
-- 1. settings  (SettingsRepository: SELECT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "settings_select" ON "settings";
CREATE POLICY "settings_select" ON "settings" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "settings_update" ON "settings";
CREATE POLICY "settings_update" ON "settings" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 2. working_days  (WorkingDaysRepository: SELECT, INSERT/UPDATE via UPSERT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "working_days_select" ON "working_days";
CREATE POLICY "working_days_select" ON "working_days" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "working_days_insert" ON "working_days";
CREATE POLICY "working_days_insert" ON "working_days" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "working_days_update" ON "working_days";
CREATE POLICY "working_days_update" ON "working_days" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 3. schedule_overrides  (ScheduleOverridesRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "schedule_overrides_select" ON "schedule_overrides";
CREATE POLICY "schedule_overrides_select" ON "schedule_overrides" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "schedule_overrides_insert" ON "schedule_overrides";
CREATE POLICY "schedule_overrides_insert" ON "schedule_overrides" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "schedule_overrides_update" ON "schedule_overrides";
CREATE POLICY "schedule_overrides_update" ON "schedule_overrides" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 4. packages  (PackagesRepository: SELECT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "packages_select" ON "packages";
CREATE POLICY "packages_select" ON "packages" FOR SELECT TO anon USING (true);

-- -----------------------------------------------------------------
-- 5. patients  (PatientsRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "patients_select" ON "patients";
CREATE POLICY "patients_select" ON "patients" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "patients_insert" ON "patients";
CREATE POLICY "patients_insert" ON "patients" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "patients_update" ON "patients";
CREATE POLICY "patients_update" ON "patients" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 6. appointments  (AppointmentsRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "appointments_select" ON "appointments";
CREATE POLICY "appointments_select" ON "appointments" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "appointments_insert" ON "appointments";
CREATE POLICY "appointments_insert" ON "appointments" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "appointments_update" ON "appointments";
CREATE POLICY "appointments_update" ON "appointments" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 7. measurements  (MeasurementsRepository: SELECT, INSERT, UPDATE, DELETE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "measurements_select" ON "measurements";
CREATE POLICY "measurements_select" ON "measurements" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "measurements_insert" ON "measurements";
CREATE POLICY "measurements_insert" ON "measurements" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "measurements_update" ON "measurements";
CREATE POLICY "measurements_update" ON "measurements" FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "measurements_delete" ON "measurements";
CREATE POLICY "measurements_delete" ON "measurements" FOR DELETE TO anon USING (true);

-- -----------------------------------------------------------------
-- 8. consultation_notes  (ConsultationNotesRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "consultation_notes_select" ON "consultation_notes";
CREATE POLICY "consultation_notes_select" ON "consultation_notes" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "consultation_notes_insert" ON "consultation_notes";
CREATE POLICY "consultation_notes_insert" ON "consultation_notes" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "consultation_notes_update" ON "consultation_notes";
CREATE POLICY "consultation_notes_update" ON "consultation_notes" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 9. recommendations  (RecommendationsRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "recommendations_select" ON "recommendations";
CREATE POLICY "recommendations_select" ON "recommendations" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "recommendations_insert" ON "recommendations";
CREATE POLICY "recommendations_insert" ON "recommendations" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "recommendations_update" ON "recommendations";
CREATE POLICY "recommendations_update" ON "recommendations" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 10. lab_reports  (LabReportsRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "lab_reports_select" ON "lab_reports";
CREATE POLICY "lab_reports_select" ON "lab_reports" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "lab_reports_insert" ON "lab_reports";
CREATE POLICY "lab_reports_insert" ON "lab_reports" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "lab_reports_update" ON "lab_reports";
CREATE POLICY "lab_reports_update" ON "lab_reports" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 11. diet_plans  (DietPlansRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "diet_plans_select" ON "diet_plans";
CREATE POLICY "diet_plans_select" ON "diet_plans" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "diet_plans_insert" ON "diet_plans";
CREATE POLICY "diet_plans_insert" ON "diet_plans" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "diet_plans_update" ON "diet_plans";
CREATE POLICY "diet_plans_update" ON "diet_plans" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 12. timeline_events  (TimelineRepository: SELECT, INSERT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "timeline_events_select" ON "timeline_events";
CREATE POLICY "timeline_events_select" ON "timeline_events" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "timeline_events_insert" ON "timeline_events";
CREATE POLICY "timeline_events_insert" ON "timeline_events" FOR INSERT TO anon WITH CHECK (true);

-- -----------------------------------------------------------------
-- 13. whatsapp_logs  (WhatsappLogsRepository: SELECT, INSERT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "whatsapp_logs_select" ON "whatsapp_logs";
CREATE POLICY "whatsapp_logs_select" ON "whatsapp_logs" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "whatsapp_logs_insert" ON "whatsapp_logs";
CREATE POLICY "whatsapp_logs_insert" ON "whatsapp_logs" FOR INSERT TO anon WITH CHECK (true);

-- -----------------------------------------------------------------
-- 14. audit_logs  (AuditLogsRepository: SELECT, INSERT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "audit_logs_select" ON "audit_logs";
CREATE POLICY "audit_logs_select" ON "audit_logs" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "audit_logs_insert" ON "audit_logs";
CREATE POLICY "audit_logs_insert" ON "audit_logs" FOR INSERT TO anon WITH CHECK (true);

-- -----------------------------------------------------------------
-- 15. invoices  (InvoicesRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "invoices_select" ON "invoices";
CREATE POLICY "invoices_select" ON "invoices" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "invoices_insert" ON "invoices";
CREATE POLICY "invoices_insert" ON "invoices" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "invoices_update" ON "invoices";
CREATE POLICY "invoices_update" ON "invoices" FOR UPDATE TO anon USING (true) WITH CHECK (true);

-- -----------------------------------------------------------------
-- 16. admins  (AdminsRepository: SELECT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "admins_select" ON "admins";
CREATE POLICY "admins_select"
ON "admins"
FOR SELECT
TO anon
USING (true);

DROP POLICY IF EXISTS "admins_insert" ON "admins";
DROP POLICY IF EXISTS "admins_update" ON "admins";

-- -----------------------------------------------------------------
-- 17. calendar_events  (CalendarRepository: SELECT, INSERT, UPDATE, DELETE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "calendar_events_select" ON "calendar_events";
CREATE POLICY "calendar_events_select" ON "calendar_events" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "calendar_events_insert" ON "calendar_events";
CREATE POLICY "calendar_events_insert" ON "calendar_events" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "calendar_events_update" ON "calendar_events";
CREATE POLICY "calendar_events_update" ON "calendar_events" FOR UPDATE TO anon USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "calendar_events_delete" ON "calendar_events";
CREATE POLICY "calendar_events_delete" ON "calendar_events" FOR DELETE TO anon USING (true);

-- -----------------------------------------------------------------
-- 18. email_logs  (EmailLogsRepository: SELECT, INSERT)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "email_logs_select" ON "email_logs";
CREATE POLICY "email_logs_select" ON "email_logs" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "email_logs_insert" ON "email_logs";
CREATE POLICY "email_logs_insert" ON "email_logs" FOR INSERT TO anon WITH CHECK (true);

-- -----------------------------------------------------------------
-- 19. payments  (PaymentsRepository: SELECT, INSERT, UPDATE)
-- -----------------------------------------------------------------
DROP POLICY IF EXISTS "payments_select" ON "payments";
CREATE POLICY "payments_select" ON "payments" FOR SELECT TO anon USING (true);

DROP POLICY IF EXISTS "payments_insert" ON "payments";
CREATE POLICY "payments_insert" ON "payments" FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "payments_update" ON "payments";
CREATE POLICY "payments_update" ON "payments" FOR UPDATE TO anon USING (true) WITH CHECK (true);

COMMIT;
