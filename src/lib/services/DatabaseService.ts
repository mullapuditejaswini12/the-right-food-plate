/**
 * Core Database Service
 * 
 * Abstracts the physical data layer (currently db.json) from the domain services.
 * In the future, this file will be replaced with a Prisma or Postgres client.
 * The domain services (BookingService, PatientService) will not need to change.
 */

import { readDb, writeDb, DatabaseSchema } from '../db';
import {
  IPatientsRepository,
  IAppointmentsRepository,
  IPackagesRepository,
  IPaymentsRepository,
  ISettingsRepository,
  IWorkingDaysRepository,
  IMeasurementsRepository,
  ITimelineRepository,
  IInvoicesRepository,
  IRecommendationsRepository,
  IScheduleOverridesRepository,
  IAuditLogsRepository,
  IAdminsRepository,
  ICalendarEventsRepository,
  IWhatsappLogsRepository,
  IEmailLogsRepository,
  ILabReportsRepository,
  IDietPlansRepository,
  IConsultationNotesRepository
} from '../repositories/interfaces';

import { SettingsRepository } from '../repositories/SettingsRepository';
import { WorkingDaysRepository } from '../repositories/WorkingDaysRepository';
import { PackagesRepository } from '../repositories/PackagesRepository';
import { PatientsRepository } from '../repositories/PatientsRepository';
import { MeasurementsRepository } from '../repositories/MeasurementsRepository';
import { TimelineRepository } from '../repositories/TimelineRepository';
import { AppointmentsRepository } from '../repositories/AppointmentsRepository';
import { PaymentsRepository } from '../repositories/PaymentsRepository';
import { ScheduleOverridesRepository } from '../repositories/ScheduleOverridesRepository';

export class DatabaseService {
  // ---------------------------------------------------------
  // Phase 3.3 Compatibility Layer Architecture
  // ---------------------------------------------------------
  // These repositories are being instantiated incrementally.
  // DatabaseService will eventually delegate operations to them,
  // preventing the need to rewrite the domain services all at once.
  static patients: IPatientsRepository = new PatientsRepository();
  static appointments: IAppointmentsRepository = new AppointmentsRepository();
  static packages: IPackagesRepository = new PackagesRepository();
  static payments: IPaymentsRepository = new PaymentsRepository();
  static settings: ISettingsRepository = new SettingsRepository();
  static workingDays: IWorkingDaysRepository = new WorkingDaysRepository();
  static measurements: IMeasurementsRepository = new MeasurementsRepository();
  static timeline: ITimelineRepository = new TimelineRepository();
  static invoices?: IInvoicesRepository;
  static recommendations?: IRecommendationsRepository;
  static scheduleOverrides: IScheduleOverridesRepository = new ScheduleOverridesRepository();
  static auditLogs?: IAuditLogsRepository;
  static admins?: IAdminsRepository;
  static calendarEvents?: ICalendarEventsRepository;
  static whatsappLogs?: IWhatsappLogsRepository;
  static emailLogs?: IEmailLogsRepository;
  static labReports?: ILabReportsRepository;
  static dietPlans?: IDietPlansRepository;
  static consultationNotes?: IConsultationNotesRepository;

  /**
   * Reads the entire schema (Legacy JSON Flow)
   * Future: Will be deprecated once all services migrate to calling Repositories directly.
   */
  static async getContext(): Promise<DatabaseSchema> {
    return readDb(); // Currently maintaining functionality via db.json
  }

  /**
   * Writes the entire schema (Legacy JSON Flow)
   * Future: Will be deprecated. Write operations will be handled by specific Repositories.
   */
  static async saveContext(data: DatabaseSchema): Promise<void> {
    writeDb(data);
  }
}
