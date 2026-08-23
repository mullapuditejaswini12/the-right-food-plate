import { NextResponse } from 'next/server';
import { requireAdmin } from '@/app/actions/auth';
import { BookingService } from '@/lib/services/BookingService';
import { PatientService } from '@/lib/services/PatientService';
import { ClinicCalendarService } from '@/lib/services/ClinicCalendarService';
import { CalendarRepository } from '@/lib/repositories/CalendarRepository';

export async function POST(request: Request) {
  // 1. Authenticate Admin
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 2. Parse Body
    const body = await request.json();
    const { appointmentId } = body;

    if (!appointmentId) {
      return NextResponse.json({ success: false, error: 'appointmentId is required' }, { status: 400 });
    }

    // 3. Validate Appointment and Patient
    const appointment = await BookingService.getAppointment(appointmentId);
    if (!appointment) {
      return NextResponse.json({ success: false, error: 'Appointment not found' }, { status: 404 });
    }

    const patient = await PatientService.getPatientById(appointment.patientId);
    if (!patient) {
      return NextResponse.json({ success: false, error: 'Patient not found' }, { status: 404 });
    }

    // 4. Trigger Existing Sync Logic (which handles idempotency and Meet generation natively)
    const result = await ClinicCalendarService.syncAppointment(appointment, patient);

    if (result.success) {
      // Fetch the generated/updated calendar sync record to get the Meet link
      const calendarRepo = new CalendarRepository();
      const syncRecord = await calendarRepo.findByAppointment(appointmentId);

      return NextResponse.json({
        success: true,
        appointmentId: appointmentId,
        googleEventId: result.eventId,
        googleMeetLink: syncRecord?.google_meet_link || null
      });
    } else {
      // Failed syncs are natively handled by syncAppointment (status FAILED persisted)
      // but we return 500 error here so the admin dashboard knows it failed.
      return NextResponse.json({ success: false, error: 'Google Calendar synchronization failed' }, { status: 500 });
    }
  } catch (err) {
    console.error('[Calendar Sync API] Error:', err instanceof Error ? err.message : err);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
