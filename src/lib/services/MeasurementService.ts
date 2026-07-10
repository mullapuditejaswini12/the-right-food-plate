import { readDb, writeDb, Measurement, generateId } from "@/lib/db";
import { AuditService } from "./AuditService";

export class MeasurementService {
  static async addMeasurement(data: Omit<Measurement, 'id' | 'date'>): Promise<Measurement> {
    const db = readDb();
    if (!db.measurements) db.measurements = [];

    const newMeasurement: Measurement = {
      ...data,
      id: generateId('MSR'),
      date: new Date().toISOString(),
    };

    db.measurements.push(newMeasurement);
    writeDb(db);

    await AuditService.log('Measurement Recorded', 'Patient', newMeasurement.patientId, 'System');
    return newMeasurement;
  }

  static async getMeasurementsForPatient(patientId: string): Promise<Measurement[]> {
    const db = readDb();
    if (!db.measurements) return [];
    return db.measurements
      .filter((m: Measurement) => m.patientId === patientId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static async getLatestMeasurement(patientId: string): Promise<Measurement | null> {
    const measurements = await this.getMeasurementsForPatient(patientId);
    return measurements.length > 0 ? measurements[0] : null;
  }
}
