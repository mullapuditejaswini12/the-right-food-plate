import { IWhatsappLogsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { WhatsappLog } from '../db';

export class WhatsappLogsRepository implements IWhatsappLogsRepository {
  
  async create(log: WhatsappLog): Promise<WhatsappLog> {
    const { data, error } = await supabase
      .from('whatsapp_logs')
      .insert(log)
      .select()
      .single();

    if (error) {
      console.error('Error creating whatsapp log:', error);
      throw new Error('Failed to create whatsapp log');
    }

    return data as WhatsappLog;
  }

  async listByPatient(patientId: string): Promise<WhatsappLog[]> {
    const { data, error } = await supabase
      .from('whatsapp_logs')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching whatsapp logs for patient ${patientId}:`, error);
      throw new Error('Failed to fetch whatsapp logs by patient ID');
    }

    return (data || []) as WhatsappLog[];
  }
}
