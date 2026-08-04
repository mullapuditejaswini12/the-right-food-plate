import { IInvoicesRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Invoice, InvoiceStatus } from '../db';

type InvoiceRow = {
  id: string;
  patient_id: string;
  appointment_id?: string;
  status: string;
  base_price: number;
  clinical_complexity_charge: number;
  additional_services_charge: number;
  consultation_credit: number;
  final_total: number;
  created_at: string;
  updated_at?: string;
  deleted_at?: string;
};

export class InvoicesRepository implements IInvoicesRepository {
  
  private mapToDomain(row: InvoiceRow): Invoice {
    return {
      id: row.id,
      patientId: row.patient_id,
      appointmentId: row.appointment_id || undefined,
      status: row.status as InvoiceStatus,
      basePrice: Number(row.base_price),
      clinicalComplexityCharge: Number(row.clinical_complexity_charge),
      additionalServicesCharge: Number(row.additional_services_charge),
      consultationCredit: Number(row.consultation_credit),
      finalTotal: Number(row.final_total),
      createdAt: row.created_at,
      updatedAt: row.updated_at || undefined,
    };
  }

  private mapToDb(invoice: Partial<Invoice>): Partial<InvoiceRow> {
    const row: Partial<InvoiceRow> = {};
    if (invoice.id !== undefined) row.id = invoice.id;
    if (invoice.patientId !== undefined) row.patient_id = invoice.patientId;
    if (invoice.appointmentId !== undefined) row.appointment_id = invoice.appointmentId;
    if (invoice.status !== undefined) row.status = invoice.status;
    if (invoice.basePrice !== undefined) row.base_price = invoice.basePrice;
    if (invoice.clinicalComplexityCharge !== undefined) row.clinical_complexity_charge = invoice.clinicalComplexityCharge;
    if (invoice.additionalServicesCharge !== undefined) row.additional_services_charge = invoice.additionalServicesCharge;
    if (invoice.consultationCredit !== undefined) row.consultation_credit = invoice.consultationCredit;
    if (invoice.finalTotal !== undefined) row.final_total = invoice.finalTotal;
    if (invoice.createdAt !== undefined) row.created_at = invoice.createdAt;
    if (invoice.updatedAt !== undefined) row.updated_at = invoice.updatedAt;
    
    return row;
  }

  async create(invoice: Invoice): Promise<Invoice> {
    const row = this.mapToDb(invoice);
    
    const { data, error } = await supabase
      .from('invoices')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating invoice:', error);
      throw new Error('Failed to create invoice');
    }

    return this.mapToDomain(data);
  }

  async update(id: string, invoice: Partial<Invoice>): Promise<Invoice> {
    const row = this.mapToDb(invoice);
    
    const { data, error } = await supabase
      .from('invoices')
      .update(row)
      .eq('id', id)
      .is('deleted_at', null)
      .select()
      .single();

    if (error) {
      console.error(`Error updating invoice ${id}:`, error);
      throw new Error('Failed to update invoice');
    }

    return this.mapToDomain(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('invoices')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      console.error(`Error deleting invoice ${id}:`, error);
      throw new Error('Failed to delete invoice');
    }
  }

  async findById(id: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('id', id)
      .is('deleted_at', null)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      console.error(`Error fetching invoice ${id}:`, error);
      throw new Error('Failed to fetch invoice by ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findByPatient(patientId: string): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('patient_id', patientId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching invoices for patient ${patientId}:`, error);
      throw new Error('Failed to fetch invoices by patient ID');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }

  async findByAppointment(appointmentId: string): Promise<Invoice | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('appointment_id', appointmentId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching invoice for appointment ${appointmentId}:`, error);
      throw new Error('Failed to fetch invoice by appointment ID');
    }

    return data ? this.mapToDomain(data) : null;
  }

  async findAll(): Promise<Invoice[]> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all invoices:', error);
      throw new Error('Failed to fetch all invoices');
    }

    return (data || []).map(row => this.mapToDomain(row));
  }
}
