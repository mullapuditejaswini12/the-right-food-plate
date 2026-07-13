import { IPaymentsRepository } from './interfaces';
import { supabase } from '../supabase/client';
import { Payment } from '../db';

export class PaymentsRepository implements IPaymentsRepository {
  
  async create(payment: Payment): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .insert(payment)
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
}
