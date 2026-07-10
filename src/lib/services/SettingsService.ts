import { Settings } from '../db';
import { DatabaseService } from './DatabaseService';

export class SettingsService {
  
  static async getSettings(): Promise<Settings> {
    const db = await DatabaseService.getContext();
    return db.settings;
  }

  static async updateSettings(newSettings: Partial<Settings>): Promise<boolean> {
    const db = await DatabaseService.getContext();
    db.settings = { ...db.settings, ...newSettings };
    await DatabaseService.saveContext(db);
    return true;
  }
}
