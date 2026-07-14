import { Settings } from '../db';
import { DatabaseService } from './DatabaseService';

export class SettingsService {
  
  static async getSettings(): Promise<Settings> {
    const rawSettings = await DatabaseService.settings.getSettings();
    const workingDays = await DatabaseService.workingDays.findAll();

    return {
      ...rawSettings,
      workingDays: workingDays
    };
  }

  static async updateSettings(newSettings: Partial<Settings>): Promise<boolean> {
    if (newSettings.workingDays) {
      await DatabaseService.workingDays.update(newSettings.workingDays);
    }
    
    // Create a copy without workingDays for the Settings table
    const settingsUpdate = { ...newSettings };
    delete settingsUpdate.workingDays;

    if (Object.keys(settingsUpdate).length > 0) {
      await DatabaseService.settings.updateSettings(settingsUpdate);
    }
    
    return true;
  }
}
