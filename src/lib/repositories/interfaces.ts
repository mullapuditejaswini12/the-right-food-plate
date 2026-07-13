import { 
  Patient, 
  Appointment, 
  Package, 
  Payment, 
  Settings, 
  WorkingDay, 
  ScheduleOverride, 
  Measurement, 
  TimelineEvent, 
  Recommendation, 
  Invoice, 
  Admin, 
  AuditLog, 
  CalendarEvent, 
  WhatsappLog, 
  EmailLog, 
  LabReport, 
  DietPlan, 
  ConsultationNote 
} from '@/lib/db';

export interface IPatientsRepository {
  findById(id: string): Promise<Patient | null>;
  findByEmail(email: string): Promise<Patient | null>;
  findByPhone(phone: string): Promise<Patient | null>;
  findAll(): Promise<Patient[]>;
  create(patient: Patient): Promise<Patient>;
  update(id: string, patient: Partial<Patient>): Promise<Patient>;
  delete(id: string): Promise<void>;
}

export interface IAppointmentsRepository {
  findById(id: string): Promise<Appointment | null>;
  findAll(): Promise<Appointment[]>;
  findByPatientId(patientId: string): Promise<Appointment[]>;
  create(appointment: Appointment): Promise<Appointment>;
  update(id: string, appointment: Partial<Appointment>): Promise<Appointment>;
  delete(id: string): Promise<void>;
}

// Additional interfaces follow the exact same pattern for now.
// For Phase 3.3 Checkpoint 1, we establish the architecture contracts.

export interface IPackagesRepository {
  findAll(): Promise<Package[]>;
  findById(id: string): Promise<Package | null>;
}

export interface IPaymentsRepository {
  findAll(): Promise<Payment[]>;
}

export interface ISettingsRepository {
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<Settings>): Promise<Settings>;
}

export interface IWorkingDaysRepository {
  findAll(): Promise<Record<number, WorkingDay>>;
  update(days: Record<number, WorkingDay>): Promise<void>;
}

export interface IScheduleOverridesRepository {
  findAll(): Promise<ScheduleOverride[]>;
  create(override: ScheduleOverride): Promise<ScheduleOverride>;
  update(id: string, override: Partial<ScheduleOverride>): Promise<ScheduleOverride>;
}

export interface IMeasurementsRepository {
  findByPatientId(patientId: string): Promise<Measurement[]>;
  create(measurement: Measurement): Promise<Measurement>;
  update(id: string, measurement: Partial<Measurement>): Promise<Measurement>;
  delete(id: string): Promise<void>;
}

export interface ITimelineRepository {
  findByPatientId(patientId: string): Promise<TimelineEvent[]>;
  create(patientId: string, event: TimelineEvent): Promise<TimelineEvent>;
}

export interface IInvoicesRepository {
  findByPatientId(patientId: string): Promise<Invoice[]>;
  create(invoice: Invoice): Promise<Invoice>;
}

export interface IRecommendationsRepository {
  findByPatientId(patientId: string): Promise<Recommendation[]>;
  create(recommendation: Recommendation): Promise<Recommendation>;
}

export interface IAuditLogsRepository {
  findAll(): Promise<AuditLog[]>;
  create(log: AuditLog): Promise<AuditLog>;
}

export interface IAdminsRepository {
  findByUsername(username: string): Promise<Admin | null>;
}

export interface ICalendarEventsRepository {
  findByAppointmentId(appointmentId: string): Promise<CalendarEvent | null>;
}

export interface IWhatsappLogsRepository {
  findByAppointmentId(appointmentId: string): Promise<WhatsappLog[]>;
}

export interface IEmailLogsRepository {
  findByAppointmentId(appointmentId: string): Promise<EmailLog[]>;
}

export interface ILabReportsRepository {
  findByPatientId(patientId: string): Promise<LabReport[]>;
}

export interface IDietPlansRepository {
  findByPatientId(patientId: string): Promise<DietPlan[]>;
}

export interface IConsultationNotesRepository {
  findByPatientId(patientId: string): Promise<ConsultationNote[]>;
}
