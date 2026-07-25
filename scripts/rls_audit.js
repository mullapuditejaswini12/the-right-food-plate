const { createClient } = require('@supabase/supabase-js');
const SUPABASE_URL = 'https://vhgthulfzwlmuwhoycbf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoZ3RodWxmendsbXV3aG95Y2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTUwNDgsImV4cCI6MjA5OTQzMTA0OH0.t2UFwpiDowX7nmieq2MbSCw4x-i6HDvlUxah-m9AySA';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const tables = [
  'settings', 'working_days', 'schedule_overrides', 'packages',
  'patients', 'appointments', 'measurements', 'consultation_notes',
  'recommendations', 'lab_reports', 'diet_plans', 'timeline_events',
  'whatsapp_logs', 'audit_logs', 'invoices', 'admins',
  'calendar_events', 'email_logs', 'payments'
];

async function audit() {
  for (const t of tables) {
    const res = await supabase.from(t).select('*', { count: 'exact' }).limit(1);
    const blocked = (res.data && res.data.length === 0 && res.count === 0 && !res.error);
    const missing = (res.error && res.error.code === '42P01');
    const rlsErr = (res.error && res.error.message && res.error.message.includes('permission'));
    console.log(`${t}: data=${res.data ? res.data.length : 'null'} count=${res.count} status=${res.status} error=${res.error ? res.error.code + ': ' + res.error.message : 'none'} ${blocked ? '[RLS_BLOCKED]' : ''} ${missing ? '[MISSING_TABLE]' : ''}`);
  }
}
audit();
