/* eslint-disable @typescript-eslint/no-explicit-any */
import { ISettingsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Settings } from '../db';

export class SettingsRepository implements ISettingsRepository {
  async getSettings(): Promise<Settings> {
    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching settings from Supabase:', error);
      throw new Error('Failed to fetch settings');
    }

    if (!data) {
      return {
        consultationDuration: 30,
        bookingBufferMinutes: 30,
        lunchBreakEnabled: false,
        lunchStartTime: "13:00",
        lunchEndTime: "14:00",
        personalizedPlanBasePrice: 500,
        clinicalComplexityCharge: 100,
        consultationCreditEnabled: false,
        workingDays: {} as any
      } as Settings;
    }

    return {
      consultationDuration: data.consultation_duration,
      bookingBufferMinutes: data.booking_buffer_minutes,
      lunchBreakEnabled: data.lunch_break_enabled,
      lunchStartTime: data.lunch_start_time,
      lunchEndTime: data.lunch_end_time,
      personalizedPlanBasePrice: data.personalized_plan_base_price,
      clinicalComplexityCharge: data.clinical_complexity_charge,
      consultationCreditEnabled: data.consultation_credit_enabled,
      clinicGoogleRefreshToken: data.clinic_google_refresh_token,
      // Note: workingDays is populated by SettingsService
      workingDays: {} as any
    } as Settings;
  }

  async updateSettings(settings: Partial<Settings>): Promise<Settings> {
    const dbPayload = {
      consultation_duration: settings.consultationDuration,
      booking_buffer_minutes: settings.bookingBufferMinutes,
      lunch_break_enabled: settings.lunchBreakEnabled,
      lunch_start_time: settings.lunchStartTime,
      lunch_end_time: settings.lunchEndTime,
      personalized_plan_base_price: settings.personalizedPlanBasePrice,
      clinical_complexity_charge: settings.clinicalComplexityCharge,
      consultation_credit_enabled: settings.consultationCreditEnabled,
      clinic_google_refresh_token: settings.clinicGoogleRefreshToken
    };

    // Remove undefined fields
    Object.keys(dbPayload).forEach(key => {
      if ((dbPayload as any)[key] === undefined) {
        delete (dbPayload as any)[key];
      }
    });

    const { data, error } = await supabase
      .from('settings')
      .update(dbPayload)
      .eq('id', 1)
      .select()
      .single();

    if (error) {
      console.error('Error updating settings in Supabase:', error);
      throw new Error('Failed to update settings');
    }

    return {
      consultationDuration: data.consultation_duration,
      bookingBufferMinutes: data.booking_buffer_minutes,
      lunchBreakEnabled: data.lunch_break_enabled,
      lunchStartTime: data.lunch_start_time,
      lunchEndTime: data.lunch_end_time,
      personalizedPlanBasePrice: data.personalized_plan_base_price,
      clinicalComplexityCharge: data.clinical_complexity_charge,
      consultationCreditEnabled: data.consultation_credit_enabled,
      clinicGoogleRefreshToken: data.clinic_google_refresh_token,
      workingDays: {} as any
    } as Settings;
  }
}
