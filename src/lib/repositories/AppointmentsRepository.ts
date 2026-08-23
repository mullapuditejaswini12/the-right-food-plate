/* eslint-disable @typescript-eslint/no-explicit-any */
import { IAppointmentsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Appointment, AppointmentStatus, mapLeadSource, isValidLeadSource } from '../db';

type AppointmentRow = {
  id: string;
  patient_id: string;
  date: string;
  start_time: string;
  end_time: string;
  status: string;
  
  locked_until?: string;
  reservation_token?: string;
  booking_reference?: string;
  is_demo?: boolean;
  
  package_name?: string;
  package_price?: number;
  consultation_type?: string;
  optional_addons?: string[];
  discount?: number;
  payment_status?: string;
  invoice_status?: string;
  transaction_id?: string;
  meeting_link?: string;
  
  booking_id?: string;
  invoice_number?: string;
  receipt_number?: string;
  
  email_confirmation_sent?: boolean;
  whatsapp_confirmation_sent?: boolean;
  calendar_invite_sent?: boolean;
  
  internal_notes?: string;
  completed_at?: string;
  created_at: string;
  deleted_at?: string;
};

export class AppointmentsRepository implements IAppointmentsRepository {
  
  private mapToDomain(row: AppointmentRow): Appointment {
    return {
      id: row.id,
      patientId: row.patient_id,
      date: row.date,
      startTime: row.start_time,
      endTime: row.end_time,
      status: row.status as AppointmentStatus,
      
      lockedUntil: row.locked_until || undefined,
      reservationToken: row.reservation_token || undefined,
      bookingReference: row.booking_reference || undefined,
      isDemo: row.is_demo !== null ? row.is_demo : undefined,
      
      packageName: row.package_name || undefined,
      packagePrice: row.package_price !== null ? Number(row.package_price) : undefined,
      consultationType: row.consultation_type || undefined,
      optionalAddons: row.optional_addons || [],
      discount: row.discount !== null ? Number(row.discount) : undefined,
      paymentStatus: (row.payment_status as any) || undefined,
      invoiceStatus: (row.invoice_status as any) || undefined,
      transactionId: row.transaction_id || undefined,
      meetingLink: (row as any).calendar_events?.[0]?.google_meet_link || row.meeting_link || undefined,
      
      bookingId: row.booking_id || undefined,
      invoiceNumber: row.invoice_number || undefined,
      receiptNumber: row.receipt_number || undefined,
      
      emailConfirmationSent: row.email_confirmation_sent !== null ? row.email_confirmation_sent : undefined,
      whatsappConfirmationSent: row.whatsapp_confirmation_sent !== null ? row.whatsapp_confirmation_sent : undefined,
      calendarInviteSent: row.calendar_invite_sent !== null ? row.calendar_invite_sent : undefined,
      
      internalNotes: row.internal_notes || undefined,
      completedAt: row.completed_at || undefined,
      createdAt: row.created_at,
      
      leadSource: mapLeadSource((row as any).lead_source),
      utmSource: (row as any).utm_source || undefined,
      utmMedium: (row as any).utm_medium || undefined,
      utmCampaign: (row as any).utm_campaign || undefined,
      utmContent: (row as any).utm_content || undefined,
      
      timeline: undefined
    };
  }

  private mapToDb(appointment: Partial<Appointment>): Partial<AppointmentRow> {
    const row: Partial<AppointmentRow> = {};
    if (appointment.id !== undefined) row.id = appointment.id;
    if (appointment.patientId !== undefined) row.patient_id = appointment.patientId;
    if (appointment.date !== undefined) row.date = appointment.date;
    if (appointment.startTime !== undefined) row.start_time = appointment.startTime;
    if (appointment.endTime !== undefined) row.end_time = appointment.endTime;
    if (appointment.status !== undefined) row.status = appointment.status;
    
    if (appointment.lockedUntil !== undefined) row.locked_until = appointment.lockedUntil;
    if (appointment.reservationToken !== undefined) row.reservation_token = appointment.reservationToken;
    if (appointment.bookingReference !== undefined) row.booking_reference = appointment.bookingReference;
    if (appointment.isDemo !== undefined) row.is_demo = appointment.isDemo;
    
    if (appointment.packageName !== undefined) row.package_name = appointment.packageName;
    if (appointment.packagePrice !== undefined) row.package_price = appointment.packagePrice;
    if (appointment.consultationType !== undefined) row.consultation_type = appointment.consultationType;
    if (appointment.optionalAddons !== undefined) row.optional_addons = appointment.optionalAddons;
    if (appointment.discount !== undefined) row.discount = appointment.discount;
    if (appointment.paymentStatus !== undefined) row.payment_status = appointment.paymentStatus;
    if (appointment.invoiceStatus !== undefined) row.invoice_status = appointment.invoiceStatus;
    if (appointment.transactionId !== undefined) row.transaction_id = appointment.transactionId;
    if (appointment.meetingLink !== undefined) row.meeting_link = appointment.meetingLink;
    
    if (appointment.bookingId !== undefined) row.booking_id = appointment.bookingId;
    if (appointment.invoiceNumber !== undefined) row.invoice_number = appointment.invoiceNumber;
    if (appointment.receiptNumber !== undefined) row.receipt_number = appointment.receiptNumber;
    
    if (appointment.emailConfirmationSent !== undefined) row.email_confirmation_sent = appointment.emailConfirmationSent;
    if (appointment.whatsappConfirmationSent !== undefined) row.whatsapp_confirmation_sent = appointment.whatsappConfirmationSent;
    if (appointment.calendarInviteSent !== undefined) row.calendar_invite_sent = appointment.calendarInviteSent;
    
    if (appointment.leadSource !== undefined) (row as any).lead_source = appointment.leadSource;
    if (appointment.utmSource !== undefined) (row as any).utm_source = appointment.utmSource;
    if (appointment.utmMedium !== undefined) (row as any).utm_medium = appointment.utmMedium;
    if (appointment.utmCampaign !== undefined) (row as any).utm_campaign = appointment.utmCampaign;
    if (appointment.utmContent !== undefined) (row as any).utm_content = appointment.utmContent;

    if (appointment.internalNotes !== undefined) row.internal_notes = appointment.internalNotes;
    if (appointment.completedAt !== undefined) row.completed_at = appointment.completedAt;
    if (appointment.createdAt !== undefined) row.created_at = appointment.createdAt;

    return row;
  }

  async create(appointment: Appointment): Promise<Appointment> {
    if (appointment.leadSource && !isValidLeadSource(appointment.leadSource)) {
      throw new Error(`Invalid lead source provided: ${appointment.leadSource}`);
    }

    const row = this.mapToDb(appointment);
    
    const { data, error } = await supabase
      .from('appointments')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating appointment:', error);
      throw new Error(`Failed to create appointment: ${error.message || error.code}`);
    }

    return this.mapToDomain(data);
  }

  async update(id: string, appointment: Partial<Appointment>): Promise<Appointment> {
    if (appointment.leadSource && !isValidLeadSource(appointment.leadSource)) {
      throw new Error(`Invalid lead source provided: ${appointment.leadSource}`);
    }

    const row = this.mapToDb(appointment);
    
    const { data, error } = await supabase
      .from('appointments')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error('Error updating appointment:', error);
      throw new Error(`Failed to update appointment: ${error.message || error.code}`);
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('appointments')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting appointment ${id}:`, error);
      throw new Error('Failed to delete appointment');
    }
  }

  async findById(id: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching appointment ${id}:`, error);
      throw new Error('Failed to fetch appointment by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByReservationToken(token: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .eq('reservation_token', token)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching appointment by token ${token}:`, error);
      throw new Error('Failed to fetch appointment by reservation token');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByBookingReference(ref: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .eq('booking_reference', ref)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching appointment by booking reference ${ref}:`, error);
      throw new Error('Failed to fetch appointment by booking reference');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByPatientId(patientId: string): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('date', { ascending: false });

    if (error) {
      console.error(`Error fetching appointments for patient ${patientId}:`, error);
      throw new Error('Failed to fetch appointments by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async listByDate(date: string): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .eq('date', date)
      .is('deleted_at', null)
      .order('start_time', { ascending: true });

    if (error) {
      console.error(`Error fetching appointments for date ${date}:`, error);
      throw new Error('Failed to fetch appointments by date');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async listBetweenDates(startDate: string, endDate: string): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .gte('date', startDate)
      .lte('date', endDate)
      .is('deleted_at', null)
      .order('date', { ascending: true })
      .order('start_time', { ascending: true });

    if (error) {
      console.error(`Error fetching appointments between ${startDate} and ${endDate}:`, error);
      throw new Error('Failed to fetch appointments between dates');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async listAll(): Promise<Appointment[]> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*, calendar_events(google_meet_link)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all appointments:', error);
      throw new Error('Failed to fetch all appointments');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async updateStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating appointment status for ${id}:`, error);
      throw new Error('Failed to update appointment status');
    }

    return this.mapToDomain(data);
  }

  async updatePaymentStatus(id: string, status: string): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments')
      .update({ payment_status: status })
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating appointment payment status for ${id}:`, error);
      throw new Error('Failed to update appointment payment status');
    }

    return this.mapToDomain(data);
  }
}
