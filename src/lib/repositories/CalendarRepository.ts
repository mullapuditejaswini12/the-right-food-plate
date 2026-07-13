import { ICalendarEventsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { CalendarEvent } from '../db';

export class CalendarRepository implements ICalendarEventsRepository {
  
  async create(event: CalendarEvent): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .insert(event)
      .select()
      .single();

    if (error) {
      console.error('Error creating calendar event:', error);
      throw new Error('Failed to create calendar event');
    }

    return data as CalendarEvent;
  }

  async update(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const { data, error } = await supabase
      .from('calendar_events')
      .update(event)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating calendar event ${id}:`, error);
      throw new Error('Failed to update calendar event');
    }

    return data as CalendarEvent;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error deleting calendar event ${id}:`, error);
      throw new Error('Failed to delete calendar event');
    }
  }

  async findById(id: string): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching calendar event ${id}:`, error);
      throw new Error('Failed to fetch calendar event by ID');
    }

    return data ? (data as CalendarEvent) : null;
  }

  async findByAppointment(appointmentId: string): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('appointment_id', appointmentId)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching calendar event by appointment ${appointmentId}:`, error);
      throw new Error('Failed to fetch calendar event by appointment ID');
    }

    return data ? (data as CalendarEvent) : null;
  }
}
