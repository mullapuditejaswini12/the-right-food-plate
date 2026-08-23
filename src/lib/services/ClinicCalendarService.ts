import { config } from '../config';
import { SettingsService } from './SettingsService';
import { encryptData, decryptData } from '../security';
import { Appointment, Patient, CalendarEvent } from '../db';
import { CalendarRepository } from '../repositories/CalendarRepository';
import { TimelineRepository } from '../repositories/TimelineRepository';
import { DatabaseService } from './DatabaseService';

export class ClinicCalendarService {
  private static get clientId() {
    return process.env.GOOGLE_CLIENT_ID || '';
  }

  private static get clientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET || '';
  }

  private static get redirectUri() {
    return `${config.app.url}/api/admin/calendar/callback`;
  }

  private static get calendarId() {
    return process.env.GOOGLE_CLINIC_CALENDAR_ID || 'primary';
  }

  static getAuthorizationUrl(): string {
    const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const options = new URLSearchParams({
      redirect_uri: this.redirectUri,
      client_id: this.clientId,
      access_type: 'offline', // Crucial: forces return of refresh token
      prompt: 'consent',      // Crucial: forces re-consent to get refresh token
      response_type: 'code',
      scope: 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/gmail.send',
    });

    return `${rootUrl}?${options.toString()}`;
  }

  static async exchangeCodeForRefreshToken(code: string): Promise<boolean> {
    const url = 'https://oauth2.googleapis.com/token';
    const values = new URLSearchParams({
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: values.toString(),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('[ClinicCalendar] Token exchange failed:', err);
      return false;
    }

    const data = await response.json();
    
    // Sometimes Google only returns refresh_token on the FIRST authorization.
    if (data.refresh_token) {
      const encrypted = await encryptData(data.refresh_token);
      await SettingsService.updateSettings({ clinicGoogleRefreshToken: encrypted });
      return true;
    }

    // If no refresh token, check if we already have one saved
    const settings = await SettingsService.getSettings();
    if (settings.clinicGoogleRefreshToken) {
      return true;
    }

    console.error('[ClinicCalendar] No refresh token returned. Admin must revoke app access in Google Account and try again.');
    return false;
  }

  private static async getAccessToken(): Promise<string | null> {
    const settings = await SettingsService.getSettings();
    if (!settings.clinicGoogleRefreshToken) return null;

    const refreshToken = await decryptData(settings.clinicGoogleRefreshToken);
    if (!refreshToken) return null;

    const url = 'https://oauth2.googleapis.com/token';
    const values = new URLSearchParams({
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: values.toString(),
    });

    if (!response.ok) {
      console.error('[ClinicCalendar] Failed to refresh access token:', await response.text());
      return null;
    }

    const data = await response.json();
    return data.access_token;
  }

  /**
   * Synchronizes an appointment to the clinic's Google Calendar.
   * If a calendar_events record exists with a google_event_id, it updates the existing event (Idempotent).
   * Otherwise it creates a new event.
   */
  static async syncAppointment(appointment: Appointment, patient: Patient): Promise<{ success: boolean; eventId?: string }> {
    try {
      const accessToken = await this.getAccessToken();
      if (!accessToken) {
        throw new Error('Clinic calendar not authorized or missing refresh token.');
      }

      const calendarRepo = new CalendarRepository();
      const existingSync = await calendarRepo.findByAppointment(appointment.id);
      
      const eventPayload = this.buildEventPayload(appointment, patient);

      // Determine if Insert or Update
      let url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events?conferenceDataVersion=1`;
      let method = 'POST';

      if (existingSync && existingSync.google_event_id) {
        url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(this.calendarId)}/events/${existingSync.google_event_id}?conferenceDataVersion=1`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventPayload),
      });

      if (!response.ok) {
        throw new Error(`Google Calendar API Error: ${await response.text()}`);
      }

      const googleEvent = await response.json();

      // Persist Sync State
      if (existingSync) {
        await calendarRepo.update(existingSync.id, {
          google_event_id: googleEvent.id,
          google_meet_link: googleEvent.hangoutLink || undefined,
          status: 'SYNCED',
          updated_at: new Date().toISOString()
        });

        if (existingSync.status !== 'SYNCED') {
          const timelineRepo = new TimelineRepository();
          await timelineRepo.create(patient.id, {
            timestamp: new Date().toISOString(),
            action: 'Added to Clinic Calendar',
            author: 'System',
            appointmentId: appointment.id
          });
        }
      } else {
        await calendarRepo.create({
          id: crypto.randomUUID(),
          appointment_id: appointment.id,
          patient_id: patient.id,
          google_event_id: googleEvent.id,
          google_meet_link: googleEvent.hangoutLink || undefined,
          calendar_provider: 'google',
          status: 'SYNCED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

        const timelineRepo = new TimelineRepository();
        await timelineRepo.create(patient.id, {
          timestamp: new Date().toISOString(),
          action: 'Added to Clinic Calendar',
          author: 'System',
          appointmentId: appointment.id
        });
      }

      return { success: true, eventId: googleEvent.id };
    } catch (error) {
      console.error('[ClinicCalendar] Sync failed for appointment', appointment.id, error);
      
      // Record failure state
      const calendarRepo = new CalendarRepository();
      const existingSync = await calendarRepo.findByAppointment(appointment.id);
      if (existingSync) {
        await calendarRepo.update(existingSync.id, { status: 'FAILED', updated_at: new Date().toISOString() });
      } else {
        await calendarRepo.create({
          id: crypto.randomUUID(),
          appointment_id: appointment.id,
          patient_id: patient.id,
          calendar_provider: 'google',
          status: 'FAILED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }

      return { success: false };
    }
  }

  private static buildEventPayload(appointment: Appointment, patient: Patient) {
    const startTimeStr = appointment.startTime.slice(0, 5);
    const endTimeStr = appointment.endTime.slice(0, 5);

    const startDateTime = `${appointment.date}T${startTimeStr}:00`;
    const endDateTime = `${appointment.date}T${endTimeStr}:00`;
    
    // Note: Do NOT put sensitive medical info here.
    return {
      summary: `Consultation: ${patient.fullName} (${appointment.packageName || 'Standard'})`,
      description: `Patient: ${patient.fullName}\nPhone: ${patient.phone}\nConsultation Type: ${appointment.consultationType || 'Virtual'}\nRef: ${appointment.bookingReference || appointment.id}`,
      start: {
        dateTime: startDateTime,
        timeZone: 'Asia/Kolkata', // Hardcoded for this clinic currently
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'Asia/Kolkata',
      },
      // Automatically generate Google Meet link if virtual
      ...(appointment.consultationType !== 'In-Person' && {
        conferenceData: {
          createRequest: {
            requestId: appointment.id,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      })
    };
  }
}
