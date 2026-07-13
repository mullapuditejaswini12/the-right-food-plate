import { IEmailLogsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { EmailLog } from '../db';

export class EmailLogsRepository implements IEmailLogsRepository {
  
  async create(log: EmailLog): Promise<EmailLog> {
    const { data, error } = await supabase
      .from('email_logs')
      .insert(log)
      .select()
      .single();

    if (error) {
      console.error('Error creating email log:', error);
      throw new Error('Failed to create email log');
    }

    return data as EmailLog;
  }

  async listByPatient(patientId: string): Promise<EmailLog[]> {
    const { data, error } = await supabase
      .from('email_logs')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching email logs for patient ${patientId}:`, error);
      throw new Error('Failed to fetch email logs by patient ID');
    }

    return (data || []) as EmailLog[];
  }
}
