import { ScheduleOverride, generateId } from '../db';
import { DatabaseService } from './DatabaseService';

export class AvailabilityService {
  
  static async getOverrides(): Promise<ScheduleOverride[]> {
    return await DatabaseService.scheduleOverrides.listAll();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static async addOverride(override: Omit<ScheduleOverride, 'id'>, adminName: string = "Admin"): Promise<boolean> {
    const newOverride = {
      id: generateId('OVR'),
      ...override,
      createdAt: new Date().toISOString()
    };
    await DatabaseService.scheduleOverrides.create(newOverride);
    return true;
  }

  static async updateOverrideStatus(id: string, status: 'Active' | 'Cancelled' | 'Completed'): Promise<boolean> {
    await DatabaseService.scheduleOverrides.update(id, { status });
    return true;
  }

  static async removeOverride(id: string): Promise<boolean> {
    await DatabaseService.scheduleOverrides.delete(id);
    return true;
  }
}
