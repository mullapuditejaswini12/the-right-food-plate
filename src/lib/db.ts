/* eslint-disable @typescript-eslint/no-explicit-any */
// --- Relational Schema Types ---

export type AppointmentStatus =
  | 'Pending Payment'
  | 'Booked'
  | 'Confirmed'
  | 'Consultation Started'
  | 'Consultation Completed'
  | 'Diet Plan Uploaded'
  | 'Diet Plan Delivered'
  | 'Follow-up Scheduled'
  | 'Completed'
  | 'Cancelled'
  | 'Rescheduled'
  | 'No Show'
  | 'Expired';

export type InvoiceStatus = 'Draft' | 'Generated' | 'Sent' | 'Viewed' | 'Paid' | 'Cancelled' | 'Refunded' | 'Expired';
export type RecommendationStatus = 'Pending' | 'Accepted' | 'Declined' | 'Expired' | 'Withdrawn';

export * from './leadSources';
import { LeadSource } from './leadSources';
export type PatientSource = LeadSource; // Legacy compat

export type PatientStatus = 'Lead' | 'Consultation Scheduled' | 'Consultation Completed' | 'Active Program' | 'Follow-up Due' | 'Completed' | 'Inactive' | 'Cancelled';

export interface Measurement {
  id: string; // MeasurementID
  patientId: string;
  appointmentId?: string; // Links measurement to a specific consultation
  date: string;
  height?: number; // cm
  weight: number; // kg
  bmi?: number;
  bodyFat?: number; // %
  waist?: number; // cm
  hip?: number; // cm
  neck?: number; // cm
  muscleMass?: number; // kg
  consultationDate?: string; // YYYY-MM-DD
}

export interface LabReport {
  id: string;
  appointmentId?: string; // Links report to a specific consultation
  name: string;
  date: string;
  doctor?: string;
  notes?: string;
  fileUrl: string;
  uploadedBy?: string; // Who uploaded this report
}

export interface DietPlan {
  id: string;
  appointmentId?: string; // Links plan to a specific consultation
  name: string;
  createdAt: string;
  durationWeeks: number;
  status: 'Active' | 'Archived';
  fileUrl: string;
}

export interface ConsultationNote {
  id: string;
  appointmentId?: string; // Links note to a specific consultation
  date: string;
  summary: string;
  observations: string;
  recommendations: string;
  privateNotes: string;
}

export interface Patient {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  age: number;
  gender: string;
  city?: string;
  country?: string;
  occupation?: string;
  
  // Body Measurements
  height: string;
  weight: string;
  bmi?: number;

  // Lifestyle
  foodPreference?: string;
  exerciseFrequency?: string;
  sleepDuration?: string;
  waterIntake?: string;
  workingHours?: string;

  // Medical & Goals
  medicalCondition: string; // Legacy
  medicalConditions?: string[]; // Array for new intake form
  concern?: string; // Booking wizard primary concern
  goals?: string[];
  allergies?: string;
  currentMedications?: string;
  
  // Notes
  notes: string; // Legacy internal notes
  additionalNotes?: string; // Patient provided notes

  // CRM Status
  leadSource?: LeadSource;
  firstLeadSource?: LeadSource;
  latestLeadSource?: LeadSource;
  status?: PatientStatus;
  lastVisit?: string;
  nextAppointment?: string;
  
  // CRM 2.0 Extended Fields
  bloodGroup?: string;
  emergencyContact?: string;
  assignedDietitian?: string;
  tags?: string[];
  
  // Records
  measurements?: Measurement[];
  labReports?: LabReport[];
  dietPlans?: DietPlan[];
  consultationNotes?: ConsultationNote[];
  timeline?: TimelineEvent[];

  createdAt: string;
  isDemo?: boolean;
}

export interface TimelineEvent {
  timestamp: string;
  action: string;
  author: string;
  appointmentId?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24-hour)
  endTime: string;   // HH:mm (24-hour)
  status: AppointmentStatus;

  // Double Booking & Payment Locks
  lockedUntil?: string; // ISO string
  reservationToken?: string;
  bookingReference?: string; // e.g. TRFP-2026-000123
  isDemo?: boolean;

  // Package & Billing
  packageName?: string;
  packagePrice?: number;
  consultationType?: string;
  optionalAddons?: string[];
  discount?: number;
  paymentStatus?: 'Pending' | 'Paid' | 'Failed' | 'Refund Pending' | 'Refunded';
  invoiceStatus?: 'Pending' | 'Generated' | 'Sent';
  transactionId?: string;
  meetingLink?: string;

  // Analytics & Marketing
  leadSource?: LeadSource;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;

  // Booking Record IDs
  bookingId?: string;
  invoiceNumber?: string;
  receiptNumber?: string;

  // Communication Placeholders (future)
  emailConfirmationSent?: boolean;
  whatsappConfirmationSent?: boolean;
  calendarInviteSent?: boolean;

  createdAt: string;
  timeline?: TimelineEvent[];
  internalNotes?: string;
  completedAt?: string;
}

export type OverrideType = 'VACATION' | 'SINGLE_DAY' | 'SINGLE_SLOT' | 'HOLIDAY';

export interface ScheduleOverride {
  id: string;
  type: OverrideType;
  startDate: string; // YYYY-MM-DD
  endDate?: string;  // YYYY-MM-DD (For Vacations)
  startTime?: string; // HH:mm (For Single Slots)
  endTime?: string;   // HH:mm (For Single Slots)
  reason: string;
  notes?: string;
  status?: 'Active' | 'Cancelled' | 'Completed';
  createdAt?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  appointmentId?: string; // Optional if not tied to one
  status: InvoiceStatus;
  basePrice: number;
  clinicalComplexityCharge: number;
  additionalServicesCharge: number;
  consultationCredit: number;
  finalTotal: number;
  invoiceNumber?: string;
  paymentId?: string;
  planId?: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Recommendation {
  id: string;
  patientId: string;
  appointmentId?: string;
  packageId: string;
  status: RecommendationStatus;
  recommendedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  entityType: 'Recommendation' | 'Invoice' | 'Payment' | 'Service' | 'Patient' | 'Appointment';
  entityId: string;
  author: string;
  requestId?: string;
  correlationId?: string;
  oldValue?: any;
  newValue?: any;
  ipAddress?: string;
  userAgent?: string;
  status?: string;
}

export interface WorkingDay {
  enabled: boolean;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
}

export interface Settings {
  consultationDuration: number; // e.g. 15, 20, 30, 45, 60
  bookingBufferMinutes: number; // Minimum lead time required before a slot can be booked
  lunchBreakEnabled: boolean;
  lunchStartTime: string; // HH:mm
  lunchEndTime: string;   // HH:mm
  workingDays: Record<number, WorkingDay>; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  
  // Pricing Settings
  personalizedPlanBasePrice?: number;
  clinicalComplexityCharge?: number;
  consultationCreditEnabled?: boolean;
  
  // Integrations
  clinicGoogleRefreshToken?: string;
}

export interface DatabaseSchema {
  patients: Patient[];
  appointments: Appointment[];
  overrides: ScheduleOverride[];
  settings: Settings;
  invoices: Invoice[];
  recommendations: Recommendation[];
  auditLogs: AuditLog[];
  measurements?: Measurement[];
}


// ==========================================
// Phase 3.2 Post-Migration Types
// ==========================================

export interface Package {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  duration_minutes: number;
  duration_label?: string;
  consultation_type: string;
  requires_initial_consultation?: boolean;
  currency?: string;
  is_active: boolean;
  display_order: number;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
}

export type ManualPaymentMethod = 'cash' | 'upi' | 'bank_transfer';

export interface Payment {
  id: string;
  appointment_id?: string;
  patient_id: string;
  gateway: string;
  gateway_transaction_id?: string;
  gateway_order_id?: string;
  gateway_response?: Record<string, unknown>;
  currency: string;
  amount: number;
  payment_status: 'Pending' | 'Paid' | 'Failed' | 'Refund Pending' | 'Refunded';
  payment_method?: string;
  receipt_url?: string;
  refund_status?: string;
  paid_at?: string;
  idempotency_key?: string;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  appointment_id: string;
  patient_id: string;
  google_event_id?: string;
  google_meet_link?: string;
  calendar_provider: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsappLog {
  id: string;
  appointment_id?: string;
  patient_id: string;
  phone: string;
  message_type: string;
  provider: string;
  status: string;
  provider_message_id?: string;
  error_message?: string;
  sent_at?: string;
  created_at: string;
}

export interface EmailLog {
  id: string;
  appointment_id?: string;
  patient_id: string;
  email: string;
  subject: string;
  message_type: string;
  provider: string;
  status: string;
  provider_message_id?: string;
  error_message?: string;
  sent_at?: string;
  created_at: string;
}

export interface Admin {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  role: string;
  is_active: boolean;
  reset_token_hash?: string | null;
  reset_token_expires_at?: string | null;
  session_version: number;
  last_login?: string;
  deleted_at?: string;
  created_at: string;
  updated_at: string;
}
