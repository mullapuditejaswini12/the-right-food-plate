import { IPaymentsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Payment } from '../db';

export class PaymentsRepository implements IPaymentsRepository {

  private mapToDb(payment: Partial<Payment>): Record<string, unknown> {
    const row: Record<string, unknown> = {};
    if (payment.id !== undefined) row.id = payment.id;
    if (payment.appointment_id !== undefined) row.appointment_id = payment.appointment_id;
    if (payment.patient_id !== undefined) row.patient_id = payment.patient_id;
    if (payment.gateway !== undefined) row.gateway = payment.gateway;
    if (payment.gateway_transaction_id !== undefined) row.gateway_transaction_id = payment.gateway_transaction_id;
    if (payment.gateway_order_id !== undefined) row.gateway_order_id = payment.gateway_order_id;
    if (payment.gateway_response !== undefined) row.gateway_response = payment.gateway_response;
    if (payment.currency !== undefined) row.currency = payment.currency;
    if (payment.amount !== undefined) row.amount = payment.amount;
    if (payment.payment_status !== undefined) row.payment_status = payment.payment_status;
    if (payment.payment_method !== undefined) row.payment_method = payment.payment_method;
    if (payment.receipt_url !== undefined) row.receipt_url = payment.receipt_url;
    if (payment.refund_status !== undefined) row.refund_status = payment.refund_status;
    if (payment.paid_at !== undefined) row.paid_at = payment.paid_at;
    if (payment.idempotency_key !== undefined) row.idempotency_key = payment.idempotency_key;
    if (payment.created_at !== undefined) row.created_at = payment.created_at;
    if (payment.updated_at !== undefined) row.updated_at = payment.updated_at;
    return row;
  }
  
  async findById(id: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching payment by id ${id}:`, error);
      throw new Error('Failed to fetch payment by id');
    }

    return data ? (data as Payment) : null;
  }

  async create(payment: Payment): Promise<Payment> {
    const row = this.mapToDb(payment);
    
    const { data, error } = await supabase
      .from('payments')
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error creating payment:', error);
      throw new Error('Failed to create payment');
    }

    return data as Payment;
  }

  async update(id: string, payment: Partial<Payment>): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update(payment)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating payment ${id}:`, error);
      throw new Error('Failed to update payment');
    }

    return data as Payment;
  }

  async findByAppointmentId(appointmentId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('appointment_id', appointmentId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching payments for appointment ${appointmentId}:`, error);
      throw new Error('Failed to fetch payments by appointment ID');
    }

    return (data || []) as Payment[];
  }

  async findByTransactionId(transactionId: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('gateway_transaction_id', transactionId)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching payment by transaction ${transactionId}:`, error);
      throw new Error('Failed to fetch payment by transaction ID');
    }

    return data ? (data as Payment) : null;
  }

  async listByPatient(patientId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error(`Error fetching payments for patient ${patientId}:`, error);
      throw new Error('Failed to fetch payments by patient ID');
    }

    return (data || []) as Payment[];
  }

  async findAll(): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all payments:', error);
      throw new Error('Failed to fetch all payments');
    }

    return (data || []) as Payment[];
  }

  async findByIdempotencyKey(key: string): Promise<Payment | null> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('idempotency_key', key)
      .maybeSingle();

    if (error) {
      console.error(`Error fetching payment by idempotency key ${key}:`, error);
      throw new Error('Failed to fetch payment by idempotency key');
    }

    return data ? (data as Payment) : null;
  }
}
