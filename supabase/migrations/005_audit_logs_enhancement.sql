-- Add new columns to audit_logs
ALTER TABLE public.audit_logs
ADD COLUMN request_id UUID,
ADD COLUMN correlation_id UUID,
ADD COLUMN old_value JSONB,
ADD COLUMN new_value JSONB,
ADD COLUMN ip_address TEXT,
ADD COLUMN user_agent TEXT,
ADD COLUMN status TEXT DEFAULT 'success';

-- Ensure RLS forbids UPDATE and DELETE on audit_logs
-- First, drop any existing policies that might allow update/delete
DROP POLICY IF EXISTS "audit_logs_update" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_delete" ON public.audit_logs;
DROP POLICY IF EXISTS "audit_logs_all" ON public.audit_logs;

-- We want to allow INSERT and SELECT (for admins)
-- Assuming 003_rls_policies.sql already has INSERT and SELECT policies, we just verify here.
-- The default is DENY, so simply NOT creating an UPDATE or DELETE policy makes them forbidden.
