import { IConsultationNotesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { ConsultationNote } from '../db';

type ConsultationNoteRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  date: string;
  summary: string;
  observations: string;
  recommendations: string;
  private_notes: string;
  deleted_at?: string;
};

export class ConsultationNotesRepository implements IConsultationNotesRepository {
  
  private mapToDomain(row: ConsultationNoteRow): ConsultationNote {
    return {
      id: row.id,
      appointmentId: row.appointment_id || undefined,
      date: row.date,
      summary: row.summary,
      observations: row.observations,
      recommendations: row.recommendations,
      privateNotes: row.private_notes,
    };
  }

  private mapToDb(note: Partial<ConsultationNote>, patientId?: string): Partial<ConsultationNoteRow> {
    const row: Partial<ConsultationNoteRow> = {};
    if (note.id !== undefined) row.id = note.id;
    if (patientId !== undefined) row.patient_id = patientId;
    if (note.appointmentId !== undefined) row.appointment_id = note.appointmentId;
    if (note.date !== undefined) row.date = note.date;
    if (note.summary !== undefined) row.summary = note.summary;
    if (note.observations !== undefined) row.observations = note.observations;
    if (note.recommendations !== undefined) row.recommendations = note.recommendations;
    if (note.privateNotes !== undefined) row.private_notes = note.privateNotes;
    
    return row;
  }

  async create(patientId: string, note: ConsultationNote): Promise<ConsultationNote> {
    const row = this.mapToDb(note, patientId);
    
    const { data, error } = await supabase
      .from('consultation_notes')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating consultation note:', error);
      throw new Error('Failed to create consultation note');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, note: Partial<ConsultationNote>): Promise<ConsultationNote> {
    const row = this.mapToDb(note);
    
    const { data, error } = await supabase
      .from('consultation_notes')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating consultation note ${id}:`, error);
      throw new Error('Failed to update consultation note');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('consultation_notes')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting consultation note ${id}:`, error);
      throw new Error('Failed to delete consultation note');
    }
  }

  async findById(id: string): Promise<ConsultationNote | null> {
    const { data, error } = await supabase
      .from('consultation_notes')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching consultation note ${id}:`, error);
      throw new Error('Failed to fetch consultation note by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async listByPatient(patientId: string): Promise<ConsultationNote[]> {
    const { data, error } = await supabase
      .from('consultation_notes')
      .select('*')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('date', { ascending: false });

    if (error) {
      console.error(`Error fetching consultation notes for patient ${patientId}:`, error);
      throw new Error('Failed to fetch consultation notes by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
