/* eslint-disable @typescript-eslint/no-explicit-any */
import { IScheduleOverridesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { ScheduleOverride, OverrideType } from '../db';

type ScheduleOverrideRow = {
  id: string;
  type: string;
  start_date: string;
  end_date?: string;
  start_time?: string;
  end_time?: string;
  reason: string;
  notes?: string;
  status?: string;
  created_at?: string;
  deleted_at?: string;
};

export class ScheduleOverridesRepository implements IScheduleOverridesRepository {
  
  private mapToDomain(row: ScheduleOverrideRow): ScheduleOverride {
    return {
      id: row.id,
      type: row.type as OverrideType,
      startDate: row.start_date,
      endDate: row.end_date || undefined,
      startTime: row.start_time || undefined,
      endTime: row.end_time || undefined,
      reason: row.reason,
      notes: row.notes || undefined,
      status: (row.status as any) || undefined,
      createdAt: row.created_at || undefined,
    };
  }

  private mapToDb(override: Partial<ScheduleOverride>): Partial<ScheduleOverrideRow> {
    const row: Partial<ScheduleOverrideRow> = {};
    if (override.id !== undefined) row.id = override.id;
    if (override.type !== undefined) row.type = override.type;
    if (override.startDate !== undefined) row.start_date = override.startDate;
    if (override.endDate !== undefined) row.end_date = override.endDate;
    if (override.startTime !== undefined) row.start_time = override.startTime;
    if (override.endTime !== undefined) row.end_time = override.endTime;
    if (override.reason !== undefined) row.reason = override.reason;
    if (override.notes !== undefined) row.notes = override.notes;
    if (override.status !== undefined) row.status = override.status;
    if (override.createdAt !== undefined) row.created_at = override.createdAt;
    
    return row;
  }

  async create(override: ScheduleOverride): Promise<ScheduleOverride> {
    const row = this.mapToDb(override);
    
    const { data, error } = await supabase
      .from('schedule_overrides')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating schedule override:', error);
      throw new Error('Failed to create schedule override');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, override: Partial<ScheduleOverride>): Promise<ScheduleOverride> {
    const row = this.mapToDb(override);
    
    const { data, error } = await supabase
      .from('schedule_overrides')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating schedule override ${id}:`, error);
      throw new Error('Failed to update schedule override');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('schedule_overrides')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting schedule override ${id}:`, error);
      throw new Error('Failed to delete schedule override');
    }
  }

  async findById(id: string): Promise<ScheduleOverride | null> {
    const { data, error } = await supabase
      .from('schedule_overrides')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching schedule override ${id}:`, error);
      throw new Error('Failed to fetch schedule override by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async listAll(): Promise<ScheduleOverride[]> {
    const { data, error } = await supabase
      .from('schedule_overrides')
      .select('*')
      .is('deleted_at', null)
      .order('start_date', { ascending: false });

    if (error) {
      console.error('Error fetching all schedule overrides:', error);
      throw new Error('Failed to fetch all schedule overrides');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
