/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { IPatientsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Patient, PatientSource, PatientStatus, mapLeadSource, isValidLeadSource } from '../db';

type PatientRow = {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  age: number;
  gender: string;
  city?: string;
  country?: string;
  occupation?: string;
  height: string;
  weight: string;
  bmi?: number | string;
  food_preference?: string;
  exercise_frequency?: string;
  sleep_duration?: string;
  water_intake?: string;
  working_hours?: string;
  medical_condition?: string;
  medical_conditions?: string[];
  concern?: string;
  goals?: string[];
  allergies?: string;
  current_medications?: string;
  notes?: string;
  additional_notes?: string;
  lead_source?: string;
  status?: string;
  last_visit?: string;
  next_appointment?: string;
  blood_group?: string;
  emergency_contact?: string;
  assigned_dietitian?: string;
  tags?: string[];
  is_demo?: boolean;
  created_at: string;
};

export class PatientsRepository implements IPatientsRepository {
  
  // Helper to map DB row to domain Patient model
  private mapToDomain(row: PatientRow): Patient {
    return {
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      email: row.email,
      age: row.age,
      gender: row.gender,
      city: row.city || undefined,
      country: row.country || undefined,
      occupation: row.occupation || undefined,
      
      height: row.height,
      weight: row.weight,
      bmi: row.bmi ? Number(row.bmi) : undefined,
      
      foodPreference: row.food_preference || undefined,
      exerciseFrequency: row.exercise_frequency || undefined,
      sleepDuration: row.sleep_duration || undefined,
      waterIntake: row.water_intake || undefined,
      workingHours: row.working_hours || undefined,
      
      medicalCondition: row.medical_condition || '',
      medicalConditions: row.medical_conditions || [],
      concern: row.concern || undefined,
      goals: row.goals || [],
      allergies: row.allergies || undefined,
      currentMedications: row.current_medications || undefined,
      
      notes: row.notes || '',
      additionalNotes: row.additional_notes || undefined,
      
      leadSource: mapLeadSource(row.lead_source),
      firstLeadSource: (row as any).first_lead_source ? mapLeadSource((row as any).first_lead_source) : undefined,
      latestLeadSource: (row as any).latest_lead_source ? mapLeadSource((row as any).latest_lead_source) : undefined,
      status: (row.status as PatientStatus) || 'Lead',
      lastVisit: row.last_visit || undefined,
      nextAppointment: row.next_appointment || undefined,
      
      bloodGroup: row.blood_group || undefined,
      emergencyContact: row.emergency_contact || undefined,
      assignedDietitian: row.assigned_dietitian || undefined,
      tags: row.tags || [],
      
      isDemo: row.is_demo,
      createdAt: row.created_at,
      
      // Relations are not fetched automatically in this basic map
      measurements: undefined,
      labReports: undefined,
      dietPlans: undefined,
      consultationNotes: undefined,
      timeline: undefined,
    };
  }

  // Helper to map domain Patient model to DB row
  private mapToDb(patient: Partial<Patient>): Partial<PatientRow> {
    const row: Partial<PatientRow> = {};
    if (patient.id !== undefined) row.id = patient.id;
    if (patient.fullName !== undefined) row.full_name = patient.fullName;
    if (patient.phone !== undefined) row.phone = patient.phone;
    if (patient.email !== undefined) row.email = patient.email;
    if (patient.age !== undefined) row.age = patient.age;
    if (patient.gender !== undefined) row.gender = patient.gender;
    if (patient.city !== undefined) row.city = patient.city;
    if (patient.country !== undefined) row.country = patient.country;
    if (patient.occupation !== undefined) row.occupation = patient.occupation;
    
    if (patient.height !== undefined) row.height = patient.height;
    if (patient.weight !== undefined) row.weight = patient.weight;
    if (patient.bmi !== undefined) row.bmi = patient.bmi;
    
    if (patient.foodPreference !== undefined) row.food_preference = patient.foodPreference;
    if (patient.exerciseFrequency !== undefined) row.exercise_frequency = patient.exerciseFrequency;
    if (patient.sleepDuration !== undefined) row.sleep_duration = patient.sleepDuration;
    if (patient.waterIntake !== undefined) row.water_intake = patient.waterIntake;
    if (patient.workingHours !== undefined) row.working_hours = patient.workingHours;
    
    if (patient.medicalCondition !== undefined) row.medical_condition = patient.medicalCondition;
    if (patient.medicalConditions !== undefined) row.medical_conditions = patient.medicalConditions;
    if (patient.concern !== undefined) row.concern = patient.concern;
    if (patient.goals !== undefined) row.goals = patient.goals;
    if (patient.allergies !== undefined) row.allergies = patient.allergies;
    if (patient.currentMedications !== undefined) row.current_medications = patient.currentMedications;
    
    if (patient.notes !== undefined) row.notes = patient.notes;
    if (patient.additionalNotes !== undefined) row.additional_notes = patient.additionalNotes;
    
    if (patient.leadSource !== undefined) row.lead_source = patient.leadSource;
    if (patient.firstLeadSource !== undefined) (row as any).first_lead_source = patient.firstLeadSource;
    if (patient.latestLeadSource !== undefined) (row as any).latest_lead_source = patient.latestLeadSource;
    
    if (patient.status !== undefined) row.status = patient.status;
    if (patient.lastVisit !== undefined) row.last_visit = patient.lastVisit;
    if (patient.nextAppointment !== undefined) row.next_appointment = patient.nextAppointment;
    
    if (patient.bloodGroup !== undefined) row.blood_group = patient.bloodGroup;
    if (patient.emergencyContact !== undefined) row.emergency_contact = patient.emergencyContact;
    if (patient.assignedDietitian !== undefined) row.assigned_dietitian = patient.assignedDietitian;
    if (patient.tags !== undefined) row.tags = patient.tags;
    
    if (patient.isDemo !== undefined) row.is_demo = patient.isDemo;
    if (patient.createdAt !== undefined) row.created_at = patient.createdAt;

    return row;
  }

  async findById(id: string): Promise<Patient | null> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      console.error(`Error fetching patient ${id}:`, error);
      throw new Error('Failed to fetch patient by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByEmail(email: string): Promise<Patient | null> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('email', email)
      .is('deleted_at', null)
      .maybeSingle(); // maybeSingle allows 0 or 1 rows without PGRST116 error

    if (error) {
      console.error(`Error fetching patient by email ${email}:`, error);
      throw new Error('Failed to fetch patient by email');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByPhone(phone: string): Promise<Patient | null> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .eq('phone', phone)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching patient by phone ${phone}:`, error);
      throw new Error('Failed to fetch patient by phone');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findAll(): Promise<Patient[]> {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all patients:', error);
      throw new Error('Failed to fetch patients');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async create(patient: Patient): Promise<Patient> {
    if (patient.leadSource && !isValidLeadSource(patient.leadSource)) {
      throw new Error(`Invalid lead source provided: ${patient.leadSource}`);
    }
    if (patient.firstLeadSource && !isValidLeadSource(patient.firstLeadSource)) {
      throw new Error(`Invalid first lead source provided: ${patient.firstLeadSource}`);
    }
    if (patient.latestLeadSource && !isValidLeadSource(patient.latestLeadSource)) {
      throw new Error(`Invalid latest lead source provided: ${patient.latestLeadSource}`);
    }

    const row = this.mapToDb(patient);
    
    const { data, error } = await supabase
      .from('patients')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating patient:', error);
      throw new Error(`Failed to create patient: ${error.message || error.code}`);
    }

    return this.mapToDomain(data);
  }

  async update(id: string, patient: Partial<Patient>): Promise<Patient> {
    if (patient.leadSource && !isValidLeadSource(patient.leadSource)) {
      throw new Error(`Invalid lead source provided: ${patient.leadSource}`);
    }
    if (patient.firstLeadSource && !isValidLeadSource(patient.firstLeadSource)) {
      throw new Error(`Invalid first lead source provided: ${patient.firstLeadSource}`);
    }
    if (patient.latestLeadSource && !isValidLeadSource(patient.latestLeadSource)) {
      throw new Error(`Invalid latest lead source provided: ${patient.latestLeadSource}`);
    }

    const row = this.mapToDb(patient);
    
    // Do not attempt to update if the mapped row is entirely empty
    if (Object.keys(row).length === 0) {
      const existing = await this.findById(id);
      if (!existing) throw new Error("Patient not found for empty update");
      return existing;
    }
    
    const { data, error } = await supabase
      .from('patients')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating patient ${id}:`, error);
      throw new Error(`Failed to update patient: ${error.message || error.code}`);
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    // Soft delete
    const { error } = await supabase
      .from('patients')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting patient ${id}:`, error);
      throw new Error('Failed to delete patient');
    }
  }
}
