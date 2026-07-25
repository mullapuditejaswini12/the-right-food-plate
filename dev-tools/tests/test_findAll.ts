import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

async function run() {
    const { data, error } = await supabase
      .from('working_days')
      .select('*')
      .order('id', { ascending: true });
    
    console.log("FETCHED ROWS:", data);

    const result: any = {};
    if (data) {
      for (const row of data) {
        const frontendId = row.id === 7 ? 0 : row.id;
        result[frontendId] = {
          enabled: row.enabled,
          startTime: row.start_time,
          endTime: row.end_time,
        };
      }
    }
    console.log("FINAL JSON:", JSON.stringify(result, null, 2));
}
run();
