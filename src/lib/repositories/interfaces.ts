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
  findAllActive(): Promise<Package[]>;
  findById(id: string): Promise<Package | null>;
  findBySlug(slug: string): Promise<Package | null>;
}

export interface IPaymentsRepository {
  findById(id: string): Promise<Payment | null>;
  create(payment: Payment): Promise<Payment>;
  update(id: string, payment: Partial<Payment>): Promise<Payment>;
  findByAppointmentId(appointmentId: string): Promise<Payment[]>;
  findByTransactionId(transactionId: string): Promise<Payment | null>;
  findByIdempotencyKey(key: string): Promise<Payment | null>;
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
  create(invoice: Invoice): Promise<Invoice>;
  update(id: string, invoice: Partial<Invoice>): Promise<Invoice>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Invoice | null>;
  findByPatient(patientId: string): Promise<Invoice[]>;
  findByAppointment(appointmentId: string): Promise<Invoice | null>;
  findAll(): Promise<Invoice[]>;
}

export interface IRecommendationsRepository {
  create(recommendation: Recommendation): Promise<Recommendation>;
  update(id: string, recommendation: Partial<Recommendation>): Promise<Recommendation>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Recommendation | null>;
  findByPatient(patientId: string): Promise<Recommendation[]>;
  updateStatus(id: string, status: string): Promise<Recommendation>;
  findAll(): Promise<Recommendation[]>;
}

export interface IAuditLogsRepository {
  create(log: AuditLog): Promise<AuditLog>;
  list(): Promise<AuditLog[]>;
  findByEntity(entityType: string, entityId: string): Promise<AuditLog[]>;
}

export interface IAdminsRepository {
  create(admin: Admin): Promise<Admin>;
  update(id: string, admin: Partial<Admin>): Promise<Admin>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<Admin | null>;
  findByUsername(username: string): Promise<Admin | null>;
  findByEmail(email: string): Promise<Admin | null>;
  findByResetToken(hash: string): Promise<Admin | null>;
}

export interface ICalendarEventsRepository {
  create(event: CalendarEvent): Promise<CalendarEvent>;
  update(id: string, event: Partial<CalendarEvent>): Promise<CalendarEvent>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<CalendarEvent | null>;
  findByAppointment(appointmentId: string): Promise<CalendarEvent | null>;
}

export interface IWhatsappLogsRepository {
  create(log: WhatsappLog): Promise<WhatsappLog>;
  listByPatient(patientId: string): Promise<WhatsappLog[]>;
}

export interface IEmailLogsRepository {
  create(log: EmailLog): Promise<EmailLog>;
  listByPatient(patientId: string): Promise<EmailLog[]>;
}

export interface ILabReportsRepository {
  create(patientId: string, report: LabReport): Promise<LabReport>;
  update(id: string, report: Partial<LabReport>): Promise<LabReport>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<LabReport | null>;
  listByPatient(patientId: string): Promise<LabReport[]>;
}

export interface IDietPlansRepository {
  create(patientId: string, plan: DietPlan): Promise<DietPlan>;
  update(id: string, plan: Partial<DietPlan>): Promise<DietPlan>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<DietPlan | null>;
  listByPatient(patientId: string): Promise<DietPlan[]>;
}

export interface IConsultationNotesRepository {
  create(patientId: string, note: ConsultationNote): Promise<ConsultationNote>;
  update(id: string, note: Partial<ConsultationNote>): Promise<ConsultationNote>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<ConsultationNote | null>;
  listByPatient(patientId: string): Promise<ConsultationNote[]>;
}
