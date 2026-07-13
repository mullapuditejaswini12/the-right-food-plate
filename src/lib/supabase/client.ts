import { createClient } from '@supabase/supabase-js';

// These should be configured in Vercel / .env.local when we are ready to connect to Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder_key';

/**
 * Centralized Supabase Client
 * 
 * Used by all PostgreSQL repositories to execute data operations.
 * We prioritize the SERVICE_ROLE_KEY for server-side trusted operations.
 */
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  }
});
