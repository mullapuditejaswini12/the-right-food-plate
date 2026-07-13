import { ILabReportsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { LabReport } from '../db';

type LabReportRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  name: string;
  date: string;
  doctor?: string;
  notes?: string;
  file_url: string;
  uploaded_by?: string;
  deleted_at?: string;
};

export class LabReportsRepository implements ILabReportsRepository {
  
  private mapToDomain(row: LabReportRow): LabReport {
    return {
      id: row.id,
      appointmentId: row.appointment_id || undefined,
      name: row.name,
      date: row.date,
      doctor: row.doctor || undefined,
      notes: row.notes || undefined,
      fileUrl: row.file_url,
      uploadedBy: row.uploaded_by || undefined,
    };
  }

  private mapToDb(report: Partial<LabReport>, patientId?: string): Partial<LabReportRow> {
    const row: Partial<LabReportRow> = {};
    if (report.id !== undefined) row.id = report.id;
    if (patientId !== undefined) row.patient_id = patientId;
    if (report.appointmentId !== undefined) row.appointment_id = report.appointmentId;
    if (report.name !== undefined) row.name = report.name;
    if (report.date !== undefined) row.date = report.date;
    if (report.doctor !== undefined) row.doctor = report.doctor;
    if (report.notes !== undefined) row.notes = report.notes;
    if (report.fileUrl !== undefined) row.file_url = report.fileUrl;
    if (report.uploadedBy !== undefined) row.uploaded_by = report.uploadedBy;
    
    return row;
  }

  async create(patientId: string, report: LabReport): Promise<LabReport> {
    const row = this.mapToDb(report, patientId);
    
    const { data, error } = await supabase
      .from('lab_reports')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating lab report:', error);
      throw new Error('Failed to create lab report');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, report: Partial<LabReport>): Promise<LabReport> {
    const row = this.mapToDb(report);
    
    const { data, error } = await supabase
      .from('lab_reports')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating lab report ${id}:`, error);
      throw new Error('Failed to update lab report');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('lab_reports')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting lab report ${id}:`, error);
      throw new Error('Failed to delete lab report');
    }
  }

  async findById(id: string): Promise<LabReport | null> {
    const { data, error } = await supabase
      .from('lab_reports')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching lab report ${id}:`, error);
      throw new Error('Failed to fetch lab report by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async listByPatient(patientId: string): Promise<LabReport[]> {
    const { data, error } = await supabase
      .from('lab_reports')
      .select('*')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('date', { ascending: false });

    if (error) {
      console.error(`Error fetching lab reports for patient ${patientId}:`, error);
      throw new Error('Failed to fetch lab reports by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
