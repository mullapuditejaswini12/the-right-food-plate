import { readDb, writeDb, Recommendation, RecommendationStatus, generateId } from "@/lib/db";
import { AuditService } from "./AuditService";

export class RecommendationService {
  static async createRecommendation(patientId: string, packageId: string, appointmentId?: string): Promise<Recommendation> {
    const db = readDb();
    if (!db.recommendations) {
      db.recommendations = [];
    }

    const rec: Recommendation = {
      id: generateId('REC'),
      patientId,
      appointmentId,
      packageId,
      status: 'Pending',
      recommendedAt: new Date().toISOString()
    };

    db.recommendations.push(rec);
    writeDb(db);

    await AuditService.log('Recommendation Created', 'Recommendation', rec.id);
    return rec;
  }

  static async updateStatus(id: string, status: RecommendationStatus): Promise<boolean> {
    const db = readDb();
    if (!db.recommendations) return false;

    const idx = db.recommendations.findIndex(r => r.id === id);
    if (idx === -1) return false;

    db.recommendations[idx].status = status;
    writeDb(db);

    let action = 'Recommendation Updated';
    if (status === 'Withdrawn') action = 'Recommendation Withdrawn';
    if (status === 'Accepted') action = 'Recommendation Accepted';
    if (status === 'Declined') action = 'Recommendation Declined';

    await AuditService.log(action, 'Recommendation', id);
    return true;
  }

  static async getForPatient(patientId: string): Promise<Recommendation[]> {
    const db = readDb();
    if (!db.recommendations) return [];
    return db.recommendations.filter(r => r.patientId === patientId);
  }
}
