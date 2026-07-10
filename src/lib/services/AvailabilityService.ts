import { ScheduleOverride, generateId } from '../db';
import { DatabaseService } from './DatabaseService';

export class AvailabilityService {
  
  static async getOverrides(): Promise<ScheduleOverride[]> {
    const db = await DatabaseService.getContext();
    return db.overrides;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static async addOverride(override: Omit<ScheduleOverride, 'id'>, adminName: string = "Admin"): Promise<boolean> {
    const db = await DatabaseService.getContext();
    db.overrides.push({
      id: generateId('OVR'),
      ...override,
      createdAt: new Date().toISOString()
    });
    await DatabaseService.saveContext(db);
    return true;
  }

  static async updateOverrideStatus(id: string, status: 'Active' | 'Cancelled' | 'Completed'): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const index = db.overrides.findIndex(o => o.id === id);
    if (index === -1) return false;

    db.overrides[index].status = status;
    await DatabaseService.saveContext(db);
    return true;
  }

  static async removeOverride(id: string): Promise<boolean> {
    const db = await DatabaseService.getContext();
    const initialLength = db.overrides.length;
    db.overrides = db.overrides.filter(o => o.id !== id);
    if (db.overrides.length < initialLength) {
      await DatabaseService.saveContext(db);
      return true;
    }
    return false;
  }
}
