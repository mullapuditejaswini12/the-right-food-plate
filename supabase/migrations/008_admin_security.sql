-- Migration: 008_admin_security.sql
-- Description: Add password reset and session versioning to the admins table

-- Add columns for password reset flow and global session invalidation
ALTER TABLE "admins"
ADD COLUMN IF NOT EXISTS "reset_token_hash" TEXT,
ADD COLUMN IF NOT EXISTS "reset_token_expires_at" TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS "session_version" INTEGER NOT NULL DEFAULT 1;

-- Seed the initial superadmin if they don't exist, using the environment fallback values
-- The password hash here MUST NOT be a plaintext password. We are migrating the existing
-- hash that was stored in the environment variable.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM admins WHERE username = 'tfp-admin') THEN
        INSERT INTO "admins" (
            id, 
            username, 
            email, 
            password_hash, 
            role, 
            is_active
        ) VALUES (
            '00000000-0000-0000-0000-000000000000', 
            'tfp-admin', 
            'care@therightfoodplate.in', 
            '100000:a7d8166fa81570283ef87b6c6efc2c21:63d33942bab9f20d3eb61c0df87f20a61f84eae7c6cfff4964eaf16fd4c9c932', 
            'superadmin', 
            true
        );
    ELSE
        UPDATE "admins"
        SET password_hash = '100000:a7d8166fa81570283ef87b6c6efc2c21:63d33942bab9f20d3eb61c0df87f20a61f84eae7c6cfff4964eaf16fd4c9c932'
        WHERE username = 'tfp-admin' AND (password_hash IS NULL OR password_hash = '');
    END IF;
END $$;
