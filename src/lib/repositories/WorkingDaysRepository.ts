import { IWorkingDaysRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { WorkingDay } from '../db';

export class WorkingDaysRepository implements IWorkingDaysRepository {
  async findAll(): Promise<Record<number, WorkingDay>> {
    const { data, error } = await supabase
      .from('working_days')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.error('Error fetching working days from Supabase:', error);
      throw new Error('Failed to fetch working days');
    }

    const result: Record<number, WorkingDay> = {};
    if (data) {
      for (const row of data) {
        // Map PostgreSQL ID (1=Mon, 7=Sun) to Frontend ID (0=Sun, 1=Mon)
        const frontendId = row.id === 7 ? 0 : row.id;
        result[frontendId] = {
          enabled: row.enabled,
          startTime: row.start_time,
          endTime: row.end_time,
        };
      }
    }
    
    return result;
  }

  async update(days: Record<number, WorkingDay>): Promise<void> {
    const upsertData = Object.entries(days).map(([idStr, day]) => {
      const frontendId = parseInt(idStr, 10);
      // Map Frontend ID (0=Sun, 1=Mon) back to PostgreSQL ID (1=Mon, 7=Sun)
      const postgresId = frontendId === 0 ? 7 : frontendId;
      return {
        id: postgresId,
        enabled: day.enabled,
        start_time: day.startTime,
        end_time: day.endTime,
      };
    });

    const { error } = await supabase
      .from('working_days')
      .upsert(upsertData, { onConflict: 'id' });

    if (error) {
      console.error('Error updating working days in Supabase:', error);
      throw new Error('Failed to update working days');
    }
  }
}
