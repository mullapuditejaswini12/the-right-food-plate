import { IRecommendationsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Recommendation, RecommendationStatus } from '../db';

type RecommendationRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  package_id: string;
  status: string;
  recommended_at: string;
  deleted_at?: string;
};

export class RecommendationsRepository implements IRecommendationsRepository {
  
  private mapToDomain(row: RecommendationRow): Recommendation {
    return {
      id: row.id,
      patientId: row.patient_id,
      appointmentId: row.appointment_id || undefined,
      packageId: row.package_id,
      status: row.status as RecommendationStatus,
      recommendedAt: row.recommended_at,
    };
  }

  private mapToDb(rec: Partial<Recommendation>): Partial<RecommendationRow> {
    const row: Partial<RecommendationRow> = {};
    if (rec.id !== undefined) row.id = rec.id;
    if (rec.patientId !== undefined) row.patient_id = rec.patientId;
    if (rec.appointmentId !== undefined) row.appointment_id = rec.appointmentId;
    if (rec.packageId !== undefined) row.package_id = rec.packageId;
    if (rec.status !== undefined) row.status = rec.status;
    if (rec.recommendedAt !== undefined) row.recommended_at = rec.recommendedAt;
    
    return row;
  }

  async create(recommendation: Recommendation): Promise<Recommendation> {
    const row = this.mapToDb(recommendation);
    
    const { data, error } = await supabase
      .from('recommendations')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating recommendation:', error);
      throw new Error('Failed to create recommendation');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, recommendation: Partial<Recommendation>): Promise<Recommendation> {
    const row = this.mapToDb(recommendation);
    
    const { data, error } = await supabase
      .from('recommendations')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating recommendation ${id}:`, error);
      throw new Error('Failed to update recommendation');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('recommendations')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting recommendation ${id}:`, error);
      throw new Error('Failed to delete recommendation');
    }
  }

  async findById(id: string): Promise<Recommendation | null> {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching recommendation ${id}:`, error);
      throw new Error('Failed to fetch recommendation by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByPatient(patientId: string): Promise<Recommendation[]> {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('recommended_at', { ascending: false });

    if (error) {
      console.error(`Error fetching recommendations for patient ${patientId}:`, error);
      throw new Error('Failed to fetch recommendations by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async updateStatus(id: string, status: string): Promise<Recommendation> {
    const { data, error } = await supabase
      .from('recommendations')
      .update({ status })
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating recommendation status for ${id}:`, error);
      throw new Error('Failed to update recommendation status');
    }

    return this.mapToDomain(data);
  }

  async findAll(): Promise<Recommendation[]> {
    const { data, error } = await supabase
      .from('recommendations')
      .select('*')
      .is('deleted_at', null)
      .order('recommended_at', { ascending: false });

    if (error) {
      console.error('Error fetching all recommendations:', error);
      throw new Error('Failed to fetch all recommendations');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
