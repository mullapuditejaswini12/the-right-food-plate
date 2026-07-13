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
  ConsultationNote,
  AppointmentStatus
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
  create(appointment: Appointment): Promise<Appointment>;
  update(id: string, appointment: Partial<Appointment>): Promise<Appointment>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Appointment | null>;
  findByReservationToken(token: string): Promise<Appointment | null>;
  findByBookingReference(ref: string): Promise<Appointment | null>;
  findByPatientId(patientId: string): Promise<Appointment[]>;
  listByDate(date: string): Promise<Appointment[]>;
  listBetweenDates(startDate: string, endDate: string): Promise<Appointment[]>;
  listAll(): Promise<Appointment[]>;
  updateStatus(id: string, status: AppointmentStatus): Promise<Appointment>;
  updatePaymentStatus(id: string, status: string): Promise<Appointment>;
}

// Additional interfaces follow the exact same pattern for now.
// For Phase 3.3 Checkpoint 1, we establish the architecture contracts.

export interface IPackagesRepository {
  findAll(): Promise<Package[]>;
  findById(id: string): Promise<Package | null>;
}

export interface IPaymentsRepository {
  create(payment: Payment): Promise<Payment>;
  update(id: string, payment: Partial<Payment>): Promise<Payment>;
  findByAppointmentId(appointmentId: string): Promise<Payment[]>;
  findByTransactionId(transactionId: string): Promise<Payment | null>;
  listByPatient(patientId: string): Promise<Payment[]>;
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
  create(override: ScheduleOverride): Promise<ScheduleOverride>;
  update(id: string, override: Partial<ScheduleOverride>): Promise<ScheduleOverride>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<ScheduleOverride | null>;
  listAll(): Promise<ScheduleOverride[]>;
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
