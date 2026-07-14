import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vhgthulfzwlmuwhoycbf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoZ3RodWxmendsbXV3aG95Y2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTUwNDgsImV4cCI6MjA5OTQzMTA0OH0.t2UFwpiDowX7nmieq2MbSCw4x-i6HDvlUxah-m9AySA';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const tablesToTest = {
  settings: ['id', 'consultation_duration', 'booking_buffer_minutes', 'lunch_break_enabled', 'lunch_start_time', 'lunch_end_time', 'personalized_plan_base_price', 'clinical_complexity_charge', 'consultation_credit_enabled', 'updated_at'],
  working_days: ['id', 'enabled', 'start_time', 'end_time'],
  schedule_overrides: ['id', 'type', 'start_date', 'end_date', 'start_time', 'end_time', 'reason', 'notes', 'status', 'created_at', 'deleted_at'],
  packages: ['id', 'name', 'description', 'price', 'duration_minutes', 'consultation_type', 'is_active', 'display_order', 'deleted_at', 'created_at', 'updated_at'],
  timeline_events: ['id', 'patient_id', 'appointment_id', 'timestamp', 'action', 'author', 'created_at'],
  consultation_notes: ['id', 'patient_id', 'appointment_id', 'date', 'summary', 'observations', 'recommendations', 'private_notes', 'deleted_at'],
  recommendations: ['id', 'patient_id', 'appointment_id', 'package_id', 'status', 'recommended_at', 'deleted_at'],
  whatsapp_logs: ['id', 'patient_id', 'appointment_id', 'phone', 'message_type', 'provider', 'status', 'provider_message_id', 'error_message', 'sent_at', 'created_at'],
  lab_reports: ['id', 'patient_id', 'appointment_id', 'name', 'date', 'doctor', 'notes', 'file_url', 'uploaded_by', 'deleted_at'],
  patients: ['id', 'full_name', 'phone', 'email', 'age', 'gender', 'city', 'country', 'occupation', 'height', 'weight', 'bmi', 'food_preference', 'exercise_frequency', 'sleep_duration', 'water_intake', 'working_hours', 'medical_condition', 'medical_conditions', 'concern', 'goals', 'allergies', 'current_medications', 'notes', 'additional_notes', 'lead_source', 'status', 'last_visit', 'next_appointment', 'blood_group', 'emergency_contact', 'assigned_dietitian', 'tags', 'is_demo', 'created_at'],
  appointments: ['id', 'patient_id', 'date', 'start_time', 'end_time', 'status', 'locked_until', 'reservation_token', 'booking_reference', 'is_demo', 'package_name', 'package_price', 'consultation_type', 'optional_addons', 'discount', 'payment_status', 'invoice_status', 'transaction_id', 'meeting_link', 'booking_id', 'invoice_number', 'receipt_number', 'email_confirmation_sent', 'whatsapp_confirmation_sent', 'calendar_invite_sent', 'internal_notes', 'completed_at', 'created_at', 'deleted_at'],
  audit_logs: ['id', 'timestamp', 'action', 'entity_type', 'entity_id', 'author'],
  diet_plans: ['id', 'patient_id', 'appointment_id', 'name', 'created_at', 'duration_weeks', 'status', 'file_url', 'deleted_at'],
  invoices: ['id', 'patient_id', 'appointment_id', 'status', 'base_price', 'clinical_complexity_charge', 'additional_services_charge', 'consultation_credit', 'final_total', 'created_at', 'updated_at', 'deleted_at'],
  measurements: ['id', 'patient_id', 'appointment_id', 'date', 'height', 'weight', 'bmi', 'body_fat', 'waist', 'hip', 'neck', 'muscle_mass', 'visceral_fat', 'skeletal_muscle', 'consultation_date', 'created_at']
};

async function audit() {
  console.log("=== SUPABASE REPOSITORY-TO-DATABASE AUDIT ===");
  for (const [table, cols] of Object.entries(tablesToTest)) {
    console.log(`\nAuditing Table: ${table}`);
    
    // Test if table exists by selecting a generic count
    const { error: tableError } = await supabase.from(table).select('*').limit(1);
    if (tableError && tableError.code === '42P01') {
      console.log(`[MISSING TABLE] ${table} does not exist in Supabase!`);
      continue;
    }

    if (tableError && tableError.code !== 'PGRST116') {
      console.log(`[RLS/OTHER ERROR] Table ${table}: ${tableError.message} (${tableError.code})`);
    }

    // Check individual columns
    const missingCols = [];
    const validCols = [];
    for (const col of cols) {
      const { error: colError } = await supabase.from(table).select(col).limit(1);
      if (colError) {
        if (colError.code === '42703') {
          missingCols.push(col);
        } else {
          console.log(`  [WARN] Column ${col} check returned: ${colError.message}`);
        }
      } else {
        validCols.push(col);
      }
    }
    
    if (missingCols.length > 0) {
      console.log(`[MISSING COLUMNS] ${missingCols.join(', ')}`);
    } else {
      console.log(`[OK] All expected columns exist.`);
    }
  }
}

audit();
