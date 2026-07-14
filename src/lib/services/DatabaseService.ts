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
import { AdminsRepository } from '../repositories/AdminsRepository';
import { AuditLogsRepository } from '../repositories/AuditLogsRepository';
import { CalendarRepository } from '../repositories/CalendarRepository';
import { InvoicesRepository } from '../repositories/InvoicesRepository';
import { RecommendationsRepository } from '../repositories/RecommendationsRepository';
import { EmailLogsRepository } from '../repositories/EmailLogsRepository';
import { WhatsappLogsRepository } from '../repositories/WhatsappLogsRepository';
import { DietPlansRepository } from '../repositories/DietPlansRepository';
import { LabReportsRepository } from '../repositories/LabReportsRepository';
import { ConsultationNotesRepository } from '../repositories/ConsultationNotesRepository';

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
  static invoices: IInvoicesRepository = new InvoicesRepository();
  static recommendations: IRecommendationsRepository = new RecommendationsRepository();
  static scheduleOverrides: IScheduleOverridesRepository = new ScheduleOverridesRepository();
  static auditLogs: IAuditLogsRepository = new AuditLogsRepository();
  static admins: IAdminsRepository = new AdminsRepository();
  static calendarEvents: ICalendarEventsRepository = new CalendarRepository();
  static whatsappLogs: IWhatsappLogsRepository = new WhatsappLogsRepository();
  static emailLogs: IEmailLogsRepository = new EmailLogsRepository();
  static labReports: ILabReportsRepository = new LabReportsRepository();
  static dietPlans: IDietPlansRepository = new DietPlansRepository();
  static consultationNotes: IConsultationNotesRepository = new ConsultationNotesRepository();

  /**
   * Reads the entire schema (Legacy JSON Flow)
   * Future: Will be deprecated once all services migrate to calling Repositories directly.
   */
  static async getContext(): Promise<DatabaseSchema> {
    console.log("[RUNTIME DIAGNOSTIC] DatabaseService.getContext() - Executing");
    const db = readDb(); // Currently maintaining functionality via db.json
    console.log("[RUNTIME DIAGNOSTIC] DatabaseService.getContext() - readDb() returned successfully:", db !== undefined);
    console.log("[RUNTIME DIAGNOSTIC] DatabaseService.getContext() - db is defined:", db !== undefined);
    console.log("[RUNTIME DIAGNOSTIC] DatabaseService.getContext() - db.settings exists:", db && db.settings !== undefined);
    console.log("[RUNTIME DIAGNOSTIC] DatabaseService.getContext() - db.settings.workingDays exists:", db && db.settings && db.settings.workingDays !== undefined);

    try {
      // Compatibility Layer: Bridge migrated configurations into legacy flow
      const settings = await this.settings.getSettings();
      if (settings) {
        db.settings = { ...db.settings, ...settings };
        
        // Merge working days properly
        const workingDays = await this.workingDays.findAll();
        if (workingDays && Object.keys(workingDays).length > 0) {
           db.settings.workingDays = { ...db.settings.workingDays, ...workingDays };
        }
      }
    } catch (e) {
      console.error("[DatabaseService] Failed to load settings from repository:", e);
    }

    try {
      const overrides = await this.scheduleOverrides.listAll();
      if (overrides) {
        db.overrides = overrides;
      }
    } catch (e) {
      console.error("[DatabaseService] Failed to load overrides from repository:", e);
    }

    return db;
  }

  /**
   * Writes the entire schema (Legacy JSON Flow)
   * Future: Will be deprecated. Write operations will be handled by specific Repositories.
   */
  static async saveContext(data: DatabaseSchema): Promise<void> {
    writeDb(data);
  }
}
