/**
 * Core Database Service
 * 
 * Abstracts the physical data layer (currently db.json) from the domain services.
 * In the future, this file will be replaced with a Prisma or Postgres client.
 * The domain services (BookingService, PatientService) will not need to change.
 */

import { readDb, writeDb, DatabaseSchema } from '../db';

export class DatabaseService {
  /**
   * Reads the entire schema. 
   * In a SQL environment, this would be replaced with specific SELECT queries in domain services.
   */
  static async getContext(): Promise<DatabaseSchema> {
    return readDb(); // Currently synchronous, but API designed as async for future proofing
  }

  /**
   * Writes the entire schema.
   * In a SQL environment, this would be replaced with UPDATE/INSERT queries in domain services.
   */
  static async saveContext(data: DatabaseSchema): Promise<void> {
    writeDb(data);
  }
}
