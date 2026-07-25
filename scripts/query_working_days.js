const { createClient } = require('@supabase/supabase-js');
const SUPABASE_URL = 'https://vhgthulfzwlmuwhoycbf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoZ3RodWxmendsbXV3aG95Y2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTUwNDgsImV4cCI6MjA5OTQzMTA0OH0.t2UFwpiDowX7nmieq2MbSCw4x-i6HDvlUxah-m9AySA';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function test() {
  const res = await supabase.from('working_days').select('*', { count: 'exact' }).order('id', { ascending: true });
  console.log(JSON.stringify(res, null, 2));
}
test();
