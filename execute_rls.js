const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const SUPABASE_URL = 'https://vhgthulfzwlmuwhoycbf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoZ3RodWxmendsbXV3aG95Y2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTUwNDgsImV4cCI6MjA5OTQzMTA0OH0.t2UFwpiDowX7nmieq2MbSCw4x-i6HDvlUxah-m9AySA';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function execute() {
  const sql = fs.readFileSync('supabase_rls_migration.sql', 'utf-8');
  const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
  if (error) {
    console.log("RPC exec_sql failed (expected if function doesn't exist):", error.message);
    console.log("This migration must be executed in the Supabase SQL Editor.");
    console.log("Attempting individual table verification instead...");
  } else {
    console.log("Migration executed successfully:", data);
  }
  
  // Verify by testing each table
  console.log("\n=== POST-MIGRATION VERIFICATION ===");
  const tables = [
    'settings', 'working_days', 'schedule_overrides', 'packages',
    'patients', 'appointments', 'measurements', 'consultation_notes',
    'recommendations', 'lab_reports', 'diet_plans', 'timeline_events',
    'whatsapp_logs', 'audit_logs', 'invoices', 'admins',
    'calendar_events', 'email_logs', 'payments'
  ];
  for (const t of tables) {
    const res = await supabase.from(t).select('*', { count: 'exact' }).limit(1);
    const blocked = (res.data && res.data.length === 0 && res.count === 0 && !res.error);
    console.log(`${t}: count=${res.count} status=${res.status} error=${res.error ? res.error.code : 'none'} ${blocked ? '[STILL_BLOCKED]' : '[OK]'}`);
  }
}
execute();
