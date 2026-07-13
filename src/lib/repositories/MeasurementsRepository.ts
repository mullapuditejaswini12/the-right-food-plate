import { IMeasurementsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Measurement } from '../db';

type MeasurementRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  date: string;
  height?: number | string;
  weight: number | string;
  bmi?: number | string;
  body_fat?: number | string;
  waist?: number | string;
  hip?: number | string;
  neck?: number | string;
  muscle_mass?: number | string;
  visceral_fat?: number | string;
  skeletal_muscle?: number | string;
  consultation_date?: string;
  created_at: string;
};

export class MeasurementsRepository implements IMeasurementsRepository {
  
  private mapToDomain(row: MeasurementRow): Measurement {
    return {
      id: row.id,
      patientId: row.patient_id,
      appointmentId: row.appointment_id || undefined,
      date: row.date,
      height: row.height ? Number(row.height) : undefined,
      weight: Number(row.weight),
      bmi: row.bmi ? Number(row.bmi) : undefined,
      bodyFat: row.body_fat ? Number(row.body_fat) : undefined,
      waist: row.waist ? Number(row.waist) : undefined,
      hip: row.hip ? Number(row.hip) : undefined,
      neck: row.neck ? Number(row.neck) : undefined,
      muscleMass: row.muscle_mass ? Number(row.muscle_mass) : undefined,
      consultationDate: row.consultation_date || undefined,
    };
  }

  private mapToDb(measurement: Partial<Measurement>): Partial<MeasurementRow> {
    const row: Partial<MeasurementRow> = {};
    if (measurement.id !== undefined) row.id = measurement.id;
    if (measurement.patientId !== undefined) row.patient_id = measurement.patientId;
    if (measurement.appointmentId !== undefined) row.appointment_id = measurement.appointmentId;
    if (measurement.date !== undefined) row.date = measurement.date;
    
    if (measurement.height !== undefined) row.height = measurement.height;
    if (measurement.weight !== undefined) row.weight = measurement.weight;
    if (measurement.bmi !== undefined) row.bmi = measurement.bmi;
    if (measurement.bodyFat !== undefined) row.body_fat = measurement.bodyFat;
    if (measurement.waist !== undefined) row.waist = measurement.waist;
    if (measurement.hip !== undefined) row.hip = measurement.hip;
    if (measurement.neck !== undefined) row.neck = measurement.neck;
    if (measurement.muscleMass !== undefined) row.muscle_mass = measurement.muscleMass;
    if (measurement.consultationDate !== undefined) row.consultation_date = measurement.consultationDate;
    
    return row;
  }

  async findByPatientId(patientId: string): Promise<Measurement[]> {
    const { data, error } = await supabase
      .from('measurements')
      .select('*')
      .eq('patient_id', patientId)
      .order('consultation_date', { ascending: false, nullsFirst: false });

    if (error) {
      console.error(`Error fetching measurements for patient ${patientId}:`, error);
      throw new Error('Failed to fetch measurements');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async create(measurement: Measurement): Promise<Measurement> {
    const row = this.mapToDb(measurement);
    
    const { data, error } = await supabase
      .from('measurements')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating measurement:', error);
      throw new Error('Failed to create measurement');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, measurement: Partial<Measurement>): Promise<Measurement> {
    const row = this.mapToDb(measurement);
    
    const { data, error } = await supabase
      .from('measurements')
      .update(row)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating measurement ${id}:`, error);
      throw new Error('Failed to update measurement');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('measurements')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Error deleting measurement ${id}:`, error);
      throw new Error('Failed to delete measurement');
    }
  }
}
