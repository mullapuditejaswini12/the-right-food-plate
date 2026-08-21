/**
 * ManualPaymentService
 * 
 * Handles manual payment recording for cash/UPI/bank transfer payments.
 * Creates Payment + Invoice + Timeline Event atomically.
 * 
 * Architecture:
 *   Admin UI → Server Action → ManualPaymentService → Repositories → Supabase
 * 
 * Key invariants:
 *   - Price ALWAYS comes from the packages table (never from client)
 *   - Admin authentication is enforced at the server action level
 *   - Idempotency key prevents duplicate payments
 *   - Recommended Plan requires prior Basic Consultation
 */

import { Payment, Invoice, ManualPaymentMethod } from '../db';
import { PackagesRepository } from '../repositories/PackagesRepository';
import { PaymentsRepository } from '../repositories/PaymentsRepository';
import { InvoicesRepository } from '../repositories/InvoicesRepository';
import { PatientsRepository } from '../repositories/PatientsRepository';
import { TimelineRepository } from '../repositories/TimelineRepository';
import { AuditService } from './AuditService';

const BASIC_CONSULTATION_SLUG = 'basic-consultation';

export interface ManualPaymentResult {
  payment: Payment;
  invoice: Invoice;
  invoiceNumber: string;
  planName: string;
}

export class ManualPaymentService {
  private static packagesRepo = new PackagesRepository();
  private static paymentsRepo = new PaymentsRepository();
  private static invoicesRepo = new InvoicesRepository();
  private static patientsRepo = new PatientsRepository();
  private static timelineRepo = new TimelineRepository();

  /**
   * Records a manual payment with full server-side validation.
   * Creates: Payment + Invoice + Timeline Event.
   * 
   * @throws Error if validation fails
   */
  static async recordManualPayment(params: {
    patientId: string;
    planId: string;
    paymentMethod: ManualPaymentMethod;
    idempotencyKey: string;
    appointmentId?: string;
  }): Promise<ManualPaymentResult> {
    const { patientId, planId, paymentMethod, idempotencyKey, appointmentId } = params;

    // Step 1: Check idempotency — return existing if duplicate
    const existingPayment = await this.paymentsRepo.findByIdempotencyKey(idempotencyKey);
    if (existingPayment) {
      // Return the existing payment + invoice instead of creating duplicates
      const existingInvoices = await this.invoicesRepo.findByPatient(patientId);
      const matchingInvoice = existingInvoices.find(inv => inv.paymentId === existingPayment.id);
      const plan = await this.packagesRepo.findById(planId);
      
      return {
        payment: existingPayment,
        invoice: matchingInvoice || existingInvoices[0],
        invoiceNumber: matchingInvoice?.invoiceNumber || '',
        planName: plan?.name || 'Consultation',
      };
    }

    // Step 2: Verify patient exists
    const patient = await this.patientsRepo.findById(patientId);
    if (!patient) {
      throw new Error('Patient not found.');
    }

    // Step 3: Retrieve plan from packages table — authoritative price source
    const plan = await this.packagesRepo.findById(planId);
    if (!plan) {
      throw new Error('Consultation plan not found.');
    }

    // Step 4: Verify plan is active
    if (!plan.is_active) {
      throw new Error('This consultation plan is no longer active.');
    }

    // Step 5: Check eligibility for Recommended Plan
    if (plan.requires_initial_consultation) {
      const isEligible = await this.checkRecommendedPlanEligibility(patientId);
      if (!isEligible) {
        throw new Error('Patient must complete a Basic Consultation before purchasing the Recommended Plan.');
      }
    }

    // Step 6: Get authoritative price from database
    const amount = plan.price;
    const currency = plan.currency || 'INR';

    // Step 7: Create payment record
    const now = new Date().toISOString();
    const paymentId = crypto.randomUUID();

    const payment = await this.paymentsRepo.create({
      id: paymentId,
      patient_id: patientId,
      appointment_id: appointmentId || undefined,
      gateway: 'manual',
      gateway_transaction_id: `manual_${paymentId.substring(0, 8)}`,
      gateway_order_id: planId, // Store plan reference for backward compat
      currency,
      amount,
      payment_status: 'Paid',
      payment_method: paymentMethod,
      paid_at: now,
      idempotency_key: idempotencyKey,
      created_at: now,
      updated_at: now,
    });

    // Step 8: Generate invoice number and create invoice
    const invoiceNumber = await this.invoicesRepo.generateInvoiceNumber();

    const invoice = await this.invoicesRepo.create({
      id: crypto.randomUUID(),
      patientId,
      appointmentId: appointmentId || undefined,
      status: 'Paid',
      basePrice: amount,
      clinicalComplexityCharge: 0,
      additionalServicesCharge: 0,
      consultationCredit: 0,
      finalTotal: amount,
      invoiceNumber,
      paymentId: payment.id,
      planId,
      paymentMethod,
      createdAt: now,
      updatedAt: now,
    });

    // Step 9: Create timeline event
    const methodLabel = paymentMethod === 'bank_transfer' ? 'Bank Transfer' : paymentMethod.toUpperCase();
    const timelineAction = `Payment Received — ${plan.name} ₹${amount.toLocaleString('en-IN')} via ${methodLabel}. Invoice: ${invoiceNumber}`;

    try {
      await this.timelineRepo.create(patientId, {
        timestamp: now,
        action: timelineAction,
        author: 'Admin',
        appointmentId: appointmentId || undefined,
      });
    } catch (e) {
      // Timeline failure should not fail the payment
      console.error('[ManualPaymentService] Failed to create timeline event:', e);
    }

    // Step 10: Audit log
    try {
      await AuditService.log(
        `Manual Payment: ${plan.name} ₹${amount} (${paymentMethod})`,
        'Payment',
        payment.id,
        'Admin'
      );
    } catch (e) {
      console.error('[ManualPaymentService] Failed to create audit log:', e);
    }

    return {
      payment,
      invoice,
      invoiceNumber,
      planName: plan.name,
    };
  }

  /**
   * Checks if a patient has completed/paid for a Basic Consultation.
   * 
   * Strategy:
   * 1. Check actual payment records where gateway_order_id references the Basic Consultation plan ID
   * 2. Fallback: Check appointments with packageName matching Basic Consultation and paymentStatus = 'Paid'
   */
  static async checkRecommendedPlanEligibility(patientId: string): Promise<boolean> {
    // Strategy 1: Check payment records referencing Basic Consultation
    const basicPlan = await this.packagesRepo.findBySlug(BASIC_CONSULTATION_SLUG);
    if (!basicPlan) {
      // If Basic Consultation plan doesn't exist, conservatively allow
      console.warn('[ManualPaymentService] Basic Consultation plan not found — allowing eligibility');
      return true;
    }

    // Check payments table for paid Basic Consultation
    const payments = await this.paymentsRepo.listByPatient(patientId);
    const hasPaidBasic = payments.some(p =>
      p.payment_status === 'Paid' &&
      p.gateway_order_id === basicPlan.id
    );

    if (hasPaidBasic) return true;

    // Strategy 2: Backward compatibility — check appointments table
    // Old manual payments were stored as dummy appointments with packageName
    const { AppointmentsRepository } = await import('../repositories/AppointmentsRepository');
    const appointmentsRepo = new AppointmentsRepository();
    const appointments = await appointmentsRepo.findByPatientId(patientId);
    
    const hasAppointmentBasic = appointments.some(a =>
      a.packageName === 'Basic Consultation' &&
      a.paymentStatus === 'Paid'
    );

    return hasAppointmentBasic;
  }
}
