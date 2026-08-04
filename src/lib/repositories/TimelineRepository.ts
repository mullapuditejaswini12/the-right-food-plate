import { ITimelineRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { TimelineEvent } from '../db';

type TimelineEventRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  timestamp: string;
  action: string;
  author: string;
  created_at: string;
};

export class TimelineRepository implements ITimelineRepository {
  
  private mapToDomain(row: TimelineEventRow): TimelineEvent {
    return {
      timestamp: row.timestamp,
      action: row.action,
      author: row.author,
    };
  }

  async findByPatientId(patientId: string): Promise<TimelineEvent[]> {
    const { data, error } = await supabase
      .from('timeline_events')
      .select('*')
      .eq('patient_id', patientId)
      .order('timestamp', { ascending: false });

    if (error) {
      console.error(`Error fetching timeline for patient ${patientId}:`, error);
      throw new Error('Failed to fetch timeline events');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async create(patientId: string, event: TimelineEvent): Promise<TimelineEvent> {
    const { data, error } = await supabase
      .from('timeline_events')
      .insert({
        patient_id: patientId,
        appointment_id: event.appointmentId || null,
        timestamp: event.timestamp,
        action: event.action,
        author: event.author,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating timeline event:', error);
      throw new Error('Failed to create timeline event');
    }

    return this.mapToDomain(data);
  }
}
