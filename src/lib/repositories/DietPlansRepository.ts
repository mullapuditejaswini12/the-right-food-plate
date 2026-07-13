import { IDietPlansRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { DietPlan } from '../db';

type DietPlanRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  name: string;
  created_at: string;
  duration_weeks: number;
  status: string;
  file_url: string;
  deleted_at?: string;
};

export class DietPlansRepository implements IDietPlansRepository {
  
  private mapToDomain(row: DietPlanRow): DietPlan {
    return {
      id: row.id,
      appointmentId: row.appointment_id || undefined,
      name: row.name,
      createdAt: row.created_at,
      durationWeeks: Number(row.duration_weeks),
      status: row.status as 'Active' | 'Archived',
      fileUrl: row.file_url,
    };
  }

  private mapToDb(plan: Partial<DietPlan>, patientId?: string): Partial<DietPlanRow> {
    const row: Partial<DietPlanRow> = {};
    if (plan.id !== undefined) row.id = plan.id;
    if (patientId !== undefined) row.patient_id = patientId;
    if (plan.appointmentId !== undefined) row.appointment_id = plan.appointmentId;
    if (plan.name !== undefined) row.name = plan.name;
    if (plan.createdAt !== undefined) row.created_at = plan.createdAt;
    if (plan.durationWeeks !== undefined) row.duration_weeks = plan.durationWeeks;
    if (plan.status !== undefined) row.status = plan.status;
    if (plan.fileUrl !== undefined) row.file_url = plan.fileUrl;
    
    return row;
  }

  async create(patientId: string, plan: DietPlan): Promise<DietPlan> {
    const row = this.mapToDb(plan, patientId);
    
    const { data, error } = await supabase
      .from('diet_plans')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating diet plan:', error);
      throw new Error('Failed to create diet plan');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, plan: Partial<DietPlan>): Promise<DietPlan> {
    const row = this.mapToDb(plan);
    
    const { data, error } = await supabase
      .from('diet_plans')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating diet plan ${id}:`, error);
      throw new Error('Failed to update diet plan');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('diet_plans')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting diet plan ${id}:`, error);
      throw new Error('Failed to delete diet plan');
    }
  }

  async findById(id: string): Promise<DietPlan | null> {
    const { data, error } = await supabase
      .from('diet_plans')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching diet plan ${id}:`, error);
      throw new Error('Failed to fetch diet plan by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async listByPatient(patientId: string): Promise<DietPlan[]> {
    const { data, error } = await supabase
      .from('diet_plans')
      .select('*')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching diet plans for patient ${patientId}:`, error);
      throw new Error('Failed to fetch diet plans by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
