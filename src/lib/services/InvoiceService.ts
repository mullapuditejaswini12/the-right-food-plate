import { readDb, writeDb, Invoice, InvoiceStatus, generateId } from "@/lib/db";
import { AuditService } from "./AuditService";

export class InvoiceService {
  static async generateInvoice(
    patientId: string, 
    basePrice: number, 
    clinicalComplexityCharge: number, 
    additionalServicesCharge: number,
    consultationCredit: number,
    appointmentId?: string
  ): Promise<Invoice> {
    const db = readDb();
    if (!db.invoices) {
      db.invoices = [];
    }

    const finalTotal = Math.max(0, basePrice + clinicalComplexityCharge + additionalServicesCharge - consultationCredit);

    const invoice: Invoice = {
      id: generateId('INV'),
      patientId,
      appointmentId,
      status: 'Generated',
      basePrice,
      clinicalComplexityCharge,
      additionalServicesCharge,
      consultationCredit,
      finalTotal,
      createdAt: new Date().toISOString()
    };

    db.invoices.push(invoice);
    writeDb(db);

    await AuditService.log('Invoice Generated', 'Invoice', invoice.id);
    return invoice;
  }

  static async updateStatus(id: string, status: InvoiceStatus): Promise<boolean> {
    const db = readDb();
    if (!db.invoices) return false;

    const idx = db.invoices.findIndex(inv => inv.id === id);
    if (idx === -1) return false;

    db.invoices[idx].status = status;
    db.invoices[idx].updatedAt = new Date().toISOString();
    writeDb(db);

    let action = `Invoice Status Changed to ${status}`;
    if (status === 'Sent') action = 'Invoice Sent';
    if (status === 'Viewed') action = 'Invoice Viewed';
    if (status === 'Paid') action = 'Payment Received';

    await AuditService.log(action, 'Invoice', id);
    return true;
  }

  static async getForPatient(patientId: string): Promise<Invoice[]> {
    const db = readDb();
    if (!db.invoices) return [];
    return db.invoices.filter(inv => inv.patientId === patientId);
  }
}
