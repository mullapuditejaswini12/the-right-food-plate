import { SettingsService } from './SettingsService';
import { decryptData } from '../security';
import { config } from '../config';
import { Appointment, Patient, Invoice, Payment, Package, EmailLog } from '../db';
import { CalendarRepository } from '../repositories/CalendarRepository';
import { TimelineRepository } from '../repositories/TimelineRepository';
import { InvoicePdfService } from './InvoicePdfService';
import { DatabaseService } from './DatabaseService';

/**
 * GmailService — Sends patient confirmation emails using the
 * clinic's authorized Google account via the Gmail API.
 *
 * Security invariants:
 *   - Refresh token is decrypted server-side only.
 *   - Access tokens are never logged or returned to the client.
 *   - Email failures never crash payment/booking flows.
 *   - Idempotency is enforced via timeline_events.
 */
export class GmailService {

  private static get clientId() {
    return process.env.GOOGLE_CLIENT_ID || '';
  }

  private static get clientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET || '';
  }

  /**
   * Obtains a short-lived Google access token from the clinic's
   * encrypted refresh token.  Mirrors ClinicCalendarService.getAccessToken().
   */
  private static async getAccessToken(): Promise<string | null> {
    const settings = await SettingsService.getSettings();
    if (!settings.clinicGoogleRefreshToken) return null;

    const refreshToken = await decryptData(settings.clinicGoogleRefreshToken);
    if (!refreshToken) return null;

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }).toString(),
    });

    if (!response.ok) {
      console.error('[GmailService] Failed to refresh access token');
      return null;
    }

    const data = await response.json();
    return data.access_token;
  }

  // ───────────────────────────────────────────────
  //  Public API
  // ───────────────────────────────────────────────

  /**
   * Sends a patient booking-confirmation email with an attached
   * invoice PDF.  Fails gracefully — never throws.
   *
   * Pre-conditions checked internally:
   *   1. patient.email exists
   *   2. google_meet_link exists in calendar_events
   *   3. No duplicate "Patient Confirmation Email Sent" timeline event
   *      for this appointment
   */
  static async sendBookingConfirmation(
    appointment: Appointment,
    patient: Patient,
    invoice: Invoice,
    payment: Payment | null,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      // ── Guard: patient email ──────────────────
      if (!patient.email) {
        console.error('[GmailService] No patient email — skipping confirmation');
        return { success: false, error: 'Missing patient email' };
      }

      // ── Guard: Meet link from calendar_events ─
      const calendarRepo = new CalendarRepository();
      const calendarEvent = await calendarRepo.findByAppointment(appointment.id);

      if (!calendarEvent?.google_meet_link) {
        console.error('[GmailService] No Meet link — skipping confirmation');
        return { success: false, error: 'Missing Google Meet link' };
      }

      // ── Guard: idempotency via timeline_events ─
      const alreadySent = await this.hasConfirmationBeenSent(patient.id, appointment.id);
      if (alreadySent) {
        console.log('[GmailService] Confirmation already sent for appointment', appointment.id);
        return { success: true }; // Idempotent no-op
      }

      // ── Generate invoice PDF ──────────────────
      let pdfBytes: Uint8Array | null = null;
      try {
        const plan = invoice.planId
          ? await DatabaseService.packages.findById(invoice.planId)
          : null;

        pdfBytes = await InvoicePdfService.generateInvoice(
          invoice,
          payment,
          patient,
          plan || null,
        );
      } catch (pdfErr) {
        console.error('[GmailService] PDF generation failed — sending email without attachment:', pdfErr);
      }

      // ── Build email ───────────────────────────
      const htmlBody = this.buildConfirmationHtml(
        appointment,
        patient,
        invoice,
        calendarEvent.google_meet_link,
      );

      const subject = `Booking Confirmed — ${appointment.consultationType || appointment.packageName || 'Consultation'} with ${config.business.dietitianName}`;

      const rawEmail = this.buildMimeMessage({
        to: patient.email,
        subject,
        htmlBody,
        pdfBytes,
        pdfFilename: `Invoice_${invoice.invoiceNumber || invoice.id}.pdf`,
      });

      // ── Send via Gmail API ────────────────────
      const accessToken = await this.getAccessToken();
      if (!accessToken) {
        console.error('[GmailService] Cannot obtain access token — skipping email');
        return { success: false, error: 'No access token' };
      }

      const sendResponse = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: rawEmail }),
        },
      );

      if (!sendResponse.ok) {
        const errText = await sendResponse.text();
        console.error('[GmailService] Gmail API error:', errText);
        return { success: false, error: `Gmail API ${sendResponse.status}` };
      }

      // ── Record success on timeline ────────────
      const timelineRepo = new TimelineRepository();
      await timelineRepo.create(patient.id, {
        timestamp: new Date().toISOString(),
        action: 'Patient Confirmation Email Sent',
        author: 'System',
        appointmentId: appointment.id,
      });

      console.log('[GmailService] Confirmation email sent for appointment', appointment.id);
      return { success: true };
    } catch (err) {
      console.error('[GmailService] Unexpected error:', err);
      return { success: false, error: 'Internal error' };
    }
  }

  // ── Send Admin Password Reset Email ─────────
  static async sendAdminPasswordReset(adminEmail: string, resetUrl: string): Promise<{ success: boolean; error?: string }> {
    try {
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2>Password Reset Request</h2>
          <p>We received a request to reset the password for your admin account at <strong>${config.business.clinicName}</strong>.</p>
          <p>If you made this request, please click the button below to securely reset your password. This link will expire in 15 minutes.</p>
          <div style="margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #0f766e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Reset Password</a>
          </div>
          <p style="font-size: 14px; color: #666;">If you did not request this, please ignore this email. Your password will remain unchanged.</p>
        </div>
      `;

      const subject = `Admin Password Reset — ${config.business.clinicName}`;

      const rawEmail = this.buildMimeMessage({
        to: adminEmail,
        subject,
        htmlBody,
      });

      const accessToken = await this.getAccessToken();
      if (!accessToken) {
        console.error('[GmailService] Cannot obtain access token for password reset');
        return { success: false, error: 'No access token' };
      }

      const sendResponse = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: rawEmail }),
        }
      );

      if (!sendResponse.ok) {
        const errorText = await sendResponse.text();
        console.error('[GmailService] Failed to send reset email via Gmail API:', errorText);
        return { success: false, error: 'Gmail API failed' };
      }

      return { success: true };
    } catch (error) {
      console.error('[GmailService] Unexpected error sending reset email:', error);
      return { success: false, error: 'Internal error' };
    }
  }

  // ── Send Standalone Invoice Confirmation ──
  static async sendStandaloneInvoiceConfirmation(
    patient: Patient,
    invoice: Invoice,
    payment: Payment,
    planName: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      if (!patient.email) {
        console.error('[GmailService] No patient email — skipping standalone confirmation');
        return { success: false, error: 'Missing patient email' };
      }

      // Generate PDF
      let pdfBytes: Uint8Array | null = null;
      try {
        pdfBytes = await InvoicePdfService.generateInvoice(
          invoice,
          payment,
          patient,
          { id: invoice.planId || '', name: planName, price: invoice.basePrice, active: true } as unknown as Package
        );
      } catch (pdfErr) {
        console.error('[GmailService] PDF generation failed for standalone invoice:', pdfErr);
      }

      const amount = `₹${invoice.finalTotal.toLocaleString('en-IN')}`;
      const invoiceRef = invoice.invoiceNumber || invoice.id.substring(0, 8);

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #0f766e;">Payment Confirmation</h2>
          <p>Dear <strong>${patient.fullName}</strong>,</p>
          <p>We have successfully received your payment for the recommended service: <strong>${planName}</strong>.</p>

          <table style="width:100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Invoice Ref:</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee;">${invoiceRef}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Amount Paid:</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee; color: #0f766e; font-weight: bold;">${amount}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Status:</strong></td>
              <td style="padding: 10px; border-bottom: 1px solid #eee; color: #16a34a; font-weight: bold;">Paid & Confirmed</td>
            </tr>
          </table>

          <p>Please find your detailed invoice attached to this email.</p>
          <p style="color: #666; font-size: 14px; margin-top: 30px;">Thank you for choosing ${config.business.clinicName}.</p>
        </div>
      `;

      const subject = `Payment Confirmed — Invoice ${invoiceRef}`;

      const rawEmail = this.buildMimeMessage({
        to: patient.email,
        subject,
        htmlBody,
        pdfBytes: pdfBytes || undefined,
        pdfFilename: `Invoice_${invoiceRef}.pdf`,
      });

      const accessToken = await this.getAccessToken();
      if (!accessToken) {
        return { success: false, error: 'No access token' };
      }

      const sendResponse = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: rawEmail }),
        }
      );

      if (!sendResponse.ok) {
        const err = await sendResponse.text();
        console.error('[GmailService] Failed to send standalone confirmation API:', err);
        return { success: false, error: 'Gmail API failed' };
      }

      // Log email delivery
      await DatabaseService.emailLogs.create({
        id: crypto.randomUUID(),
        patient_id: patient.id,
        email: patient.email,
        subject: subject,
        message_type: 'Standalone Invoice Confirmation',
        provider: 'Gmail API',
        status: 'Delivered',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as unknown as EmailLog);

      console.log('[GmailService] Standalone confirmation email sent for invoice', invoice.id);
      return { success: true };
    } catch (err) {
      console.error('[GmailService] Unexpected error standalone confirmation:', err);
      return { success: false, error: 'Internal error' };
    }
  }

  // ── Send Invoice Payment Link Email ─────────
  static async sendInvoicePaymentLink(patient: Patient, invoice: Invoice, planName: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (!patient.email) {
        return { success: false, error: 'Missing patient email' };
      }

      const paymentUrl = `${config.app.url}/pay/${invoice.id}`;
      const amount = `₹${invoice.finalTotal.toLocaleString('en-IN')}`;

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2>Complete Your Payment</h2>
          <p>Dear <strong>${patient.fullName}</strong>,</p>
          <p>An invoice has been generated for your recommended plan: <strong>${planName}</strong>.</p>
          <p>Amount Due: <strong>${amount}</strong></p>
          <p>Please click the button below to securely complete your payment:</p>
          <div style="margin: 30px 0;">
            <a href="${paymentUrl}" style="background-color: #0f766e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Pay Now</a>
          </div>
          <p style="font-size: 14px; color: #666;">If you have any questions, please contact the clinic.</p>
        </div>
      `;

      const subject = `Payment Link — ${planName} — ${config.business.clinicName}`;

      const rawEmail = this.buildMimeMessage({
        to: patient.email,
        subject,
        htmlBody,
      });

      const accessToken = await this.getAccessToken();
      if (!accessToken) {
        return { success: false, error: 'No access token' };
      }

      const sendResponse = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: rawEmail }),
        }
      );

      if (!sendResponse.ok) {
        return { success: false, error: 'Gmail API failed' };
      }

      return { success: true };
    } catch (error) {
      console.error('[GmailService] Unexpected error sending payment link:', error);
      return { success: false, error: 'Internal error' };
    }
  }
  // ───────────────────────────────────────────────
  //  Idempotency check
  // ───────────────────────────────────────────────

  private static async hasConfirmationBeenSent(
    patientId: string,
    appointmentId: string,
  ): Promise<boolean> {
    const { supabase } = await import('../supabase/client');

    const { data } = await supabase
      .from('timeline_events')
      .select('id')
      .eq('patient_id', patientId)
      .eq('appointment_id', appointmentId)
      .eq('action', 'Patient Confirmation Email Sent')
      .limit(1);

    return !!(data && data.length > 0);
  }

  // ───────────────────────────────────────────────
  //  MIME construction
  // ───────────────────────────────────────────────

  private static buildMimeMessage(opts: {
    to: string;
    subject: string;
    htmlBody: string;
    pdfBytes?: Uint8Array | null;
    pdfFilename?: string;
  }): string {
    const boundary = `boundary_${crypto.randomUUID().replace(/-/g, '')}`;

    const headers = [
      `To: ${opts.to}`,
      `Subject: ${opts.subject}`,
      'MIME-Version: 1.0',
    ];

    if (opts.pdfBytes) {
      headers.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);

      const pdfBase64 = this.uint8ToBase64(opts.pdfBytes);

      const body = [
        `--${boundary}`,
        'Content-Type: text/html; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        this.stringToBase64(opts.htmlBody),
        '',
        `--${boundary}`,
        `Content-Type: application/pdf; name="${opts.pdfFilename}"`,
        'Content-Transfer-Encoding: base64',
        `Content-Disposition: attachment; filename="${opts.pdfFilename}"`,
        '',
        pdfBase64,
        '',
        `--${boundary}--`,
      ].join('\r\n');

      return this.toBase64Url(headers.join('\r\n') + '\r\n\r\n' + body);
    }

    // No attachment — simple HTML email
    headers.push('Content-Type: text/html; charset="UTF-8"');
    headers.push('Content-Transfer-Encoding: base64');

    const body = this.stringToBase64(opts.htmlBody);
    return this.toBase64Url(headers.join('\r\n') + '\r\n\r\n' + body);
  }

  // ───────────────────────────────────────────────
  //  HTML template
  // ───────────────────────────────────────────────

  private static buildConfirmationHtml(
    appointment: Appointment,
    patient: Patient,
    invoice: Invoice,
    meetLink: string,
  ): string {
    const dateFormatted = new Date(appointment.date + 'T00:00:00').toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const startTime = this.formatTime(appointment.startTime);
    const endTime = this.formatTime(appointment.endTime);
    const amountPaid = `₹${invoice.finalTotal.toLocaleString('en-IN')}`;
    const invoiceRef = invoice.invoiceNumber || invoice.id;
    const consultationType = appointment.consultationType || appointment.packageName || 'Consultation';
    const clinicName = config.business.clinicName;
    const dietitianName = config.business.dietitianName;
    const businessEmail = config.business.businessEmail;
    const businessPhone = config.business.businessPhone;
    const whatsappDisplay = config.business.whatsappNumber;
    const whatsappLink = `https://wa.me/${whatsappDisplay.replace(/\D/g, '')}`;

    return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f8f9fa;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f9fa;padding:32px 16px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">

  <!-- Header -->
  <tr><td style="background:linear-gradient(135deg,#2d6a4f,#40916c);padding:32px 40px;text-align:center;">
    <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;">${clinicName}</h1>
    <p style="margin:8px 0 0;color:#b7e4c7;font-size:14px;">${dietitianName} &bull; ${config.business.qualification}</p>
  </td></tr>

  <!-- Success Badge -->
  <tr><td style="padding:32px 40px 0;text-align:center;">
    <div style="display:inline-block;background:#d4edda;color:#155724;border-radius:24px;padding:8px 24px;font-weight:600;font-size:14px;">
      ✓ Booking Confirmed
    </div>
  </td></tr>

  <!-- Greeting -->
  <tr><td style="padding:24px 40px 0;">
    <p style="margin:0;font-size:16px;color:#212529;">Dear <strong>${patient.fullName}</strong>,</p>
    <p style="margin:12px 0 0;font-size:14px;color:#495057;line-height:1.6;">
      Thank you for booking your consultation. Your appointment has been confirmed and is now on our clinic calendar.
    </p>
  </td></tr>

  <!-- Appointment Details -->
  <tr><td style="padding:24px 40px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f8f5;border-radius:12px;padding:24px;">
      <tr><td>
        <h3 style="margin:0 0 16px;color:#2d6a4f;font-size:16px;">Appointment Details</h3>
        <table width="100%" cellpadding="6" cellspacing="0" style="font-size:14px;color:#343a40;">
          <tr><td style="color:#6c757d;width:140px;">Consultation</td><td style="font-weight:600;">${consultationType}</td></tr>
          <tr><td style="color:#6c757d;">Date</td><td style="font-weight:600;">${dateFormatted}</td></tr>
          <tr><td style="color:#6c757d;">Time</td><td style="font-weight:600;">${startTime} – ${endTime}</td></tr>
          <tr><td style="color:#6c757d;">Amount Paid</td><td style="font-weight:600;">${amountPaid}</td></tr>
          <tr><td style="color:#6c757d;">Invoice Ref</td><td style="font-weight:600;">${invoiceRef}</td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr>

  <!-- Meet Link -->
  <tr><td style="padding:0 40px 24px;text-align:center;">
    <a href="${meetLink}" target="_blank" style="display:inline-block;background:#2d6a4f;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:14px;">
      Join Google Meet
    </a>
    <p style="margin:12px 0 0;font-size:12px;color:#6c757d;">
      Click the button at your scheduled time, or copy:<br>
      <a href="${meetLink}" style="color:#2d6a4f;">${meetLink}</a>
    </p>
  </td></tr>

  <!-- WhatsApp Support -->
  <tr><td style="padding:0 40px 24px;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f8f5;border-left:4px solid #2d6a4f;border-radius:0 8px 8px 0;padding:16px 20px;">
      <tr><td>
        <h4 style="margin:0 0 4px;color:#2d6a4f;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">WhatsApp Support</h4>
        <a href="${whatsappLink}" target="_blank" style="display:inline-block;color:#212529;font-weight:700;font-size:16px;text-decoration:none;margin-bottom:4px;">
          ${whatsappDisplay}
        </a>
        <p style="margin:0;font-size:13px;color:#6c757d;line-height:1.5;">
          For consultation questions or support, contact us on WhatsApp.
        </p>
      </td></tr>
    </table>
  </td></tr>

  <!-- Divider -->
  <tr><td style="padding:0 40px;"><hr style="border:none;border-top:1px solid #e9ecef;margin:0;"></td></tr>

  <!-- Footer -->
  <tr><td style="padding:24px 40px 32px;text-align:center;">
    <p style="margin:0;font-size:12px;color:#6c757d;line-height:1.6;">
      If you have any questions, contact us at
      <a href="mailto:${businessEmail}" style="color:#2d6a4f;">${businessEmail}</a>
      or call <a href="tel:${businessPhone}" style="color:#2d6a4f;">${businessPhone}</a>.
    </p>
    <p style="margin:12px 0 0;font-size:11px;color:#adb5bd;">
      &copy; ${new Date().getFullYear()} ${clinicName}. All rights reserved.
    </p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
  }

  // ───────────────────────────────────────────────
  //  Helpers
  // ───────────────────────────────────────────────

  private static formatTime(time: string): string {
    const [h, m] = time.slice(0, 5).split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  private static stringToBase64(str: string): string {
    return Buffer.from(str, 'utf-8').toString('base64');
  }

  private static uint8ToBase64(bytes: Uint8Array): string {
    return Buffer.from(bytes).toString('base64');
  }

  /**
   * Gmail API requires URL-safe Base64 (RFC 4648 §5) for the `raw` field.
   */
  private static toBase64Url(str: string): string {
    return Buffer.from(str, 'utf-8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
}
