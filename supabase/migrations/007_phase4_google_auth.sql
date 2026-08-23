-- Phase 4: Google Authentication & Calendar Synchronization Schema
-- Created to support Application Users (Identity) and Calendar Events (Sync Target)

-- 1. Create the `users` table for Application Identity
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  google_id TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'patient',
  patient_id UUID REFERENCES patients(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure secure lookup by google_id and email
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_patient_id ON users(patient_id);

-- Enable RLS on users table (strictly managed via service_role for this phase)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users_service_role_all" ON users USING (true) WITH CHECK (true);

-- 2. Create the `calendar_events` table (referenced in 003_rls_policies but potentially not instantiated)
CREATE TABLE IF NOT EXISTS calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  google_event_id TEXT,
  google_meet_link TEXT,
  calendar_provider TEXT DEFAULT 'google',
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for quick lookups during idempotency checks
CREATE UNIQUE INDEX IF NOT EXISTS idx_calendar_events_appointment_id ON calendar_events(appointment_id);
CREATE INDEX IF NOT EXISTS idx_calendar_events_google_event_id ON calendar_events(google_event_id);

-- RLS policies for calendar_events already exist in 003_rls_policies.sql, 
-- but we ensure the table itself is fully accessible to service_role.
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
-- service_role always has full access natively.

-- 3. Add encrypted clinic calendar refresh token to settings
ALTER TABLE settings ADD COLUMN IF NOT EXISTS clinic_google_refresh_token TEXT;

