import { ISettingsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Settings } from '../db';

export class SettingsRepository implements ISettingsRepository {
  async getSettings(): Promise<Settings> {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) {
      console.error('Error fetching settings from Supabase:', error);
      throw new Error('Failed to fetch settings');
    }

    if (!data) {
      throw new Error('Settings not found');
    }

    return data as Settings;
  }

  async updateSettings(settings: Partial<Settings>): Promise<Settings> {
    const { data, error } = await supabase
      .from('settings')
      .update(settings)
      .eq('id', 1)
      .select()
      .single();

    if (error) {
      console.error('Error updating settings in Supabase:', error);
      throw new Error('Failed to update settings');
    }

    return data as Settings;
  }
}
