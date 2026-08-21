import { PDFDocument, rgb, StandardFonts, PDFFont, Color } from 'pdf-lib';
import { Invoice, Payment, Patient } from '../db';
import { config } from '../config';

// Define minimal Package type to avoid circular dependency
interface PackageSummary {
  name: string;
  description?: string;
  price: number;
  currency?: string;
}

export class InvoicePdfService {
  static async generateInvoice(
    invoice: Invoice,
    payment: Payment | null,
    patient: Patient,
    plan: PackageSummary | null
  ): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    
    // Embed standard fonts
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    const page = pdfDoc.addPage([595.28, 841.89]); // A4 Size
    const { width, height } = page.getSize();
    
    const margin = 50;
    let cursorY = height - margin;

    // Colors
    const primaryColor = rgb(0.1, 0.4, 0.2); // Green accent
    const darkColor = rgb(0.15, 0.15, 0.15);
    const grayColor = rgb(0.4, 0.4, 0.4);
    const lightGray = rgb(0.9, 0.9, 0.9);

    const drawText = (text: string, x: number, y: number, font: PDFFont, size: number, color: Color = darkColor) => {
      page.drawText(text, { x, y, size, font, color });
    };

    const drawLine = (y: number, color: Color = lightGray) => {
      page.drawLine({
        start: { x: margin, y },
        end: { x: width - margin, y },
        thickness: 1,
        color,
      });
    };

    // ==========================================
    // 1. HEADER (BRANDING)
    // ==========================================
    drawText(config.business.dietitianName, margin, cursorY, helveticaBold, 24, primaryColor);
    cursorY -= 20;
    drawText('Clinical Nutrition / Diet Consultation', margin, cursorY, helvetica, 12, grayColor);
    cursorY -= 20;
    
    if (config.business.address) {
      drawText(config.business.address, margin, cursorY, helvetica, 10, grayColor);
      cursorY -= 15;
    }
    const contactLine = [config.business.businessPhone, config.business.businessEmail].filter(Boolean).join(' | ');
    if (contactLine) {
      drawText(contactLine, margin, cursorY, helvetica, 10, grayColor);
      cursorY -= 20;
    }

    // ==========================================
    // 2. INVOICE META
    // ==========================================
    cursorY -= 10;
    drawLine(cursorY);
    cursorY -= 30;

    drawText('INVOICE', width - margin - 100, cursorY + 10, helveticaBold, 20, darkColor);

    const invoiceNumber = invoice.invoiceNumber || 'Historical Invoice';
    drawText(`Invoice No:`, margin, cursorY, helveticaBold, 10, darkColor);
    drawText(invoiceNumber, margin + 70, cursorY, helvetica, 10, darkColor);
    cursorY -= 15;

    const invoiceDate = invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : 'N/A';
    drawText(`Invoice Date:`, margin, cursorY, helveticaBold, 10, darkColor);
    drawText(invoiceDate, margin + 70, cursorY, helvetica, 10, darkColor);
    cursorY -= 15;

    drawText(`Status:`, margin, cursorY, helveticaBold, 10, darkColor);
    const status = (invoice.status || payment?.payment_status || 'UNKNOWN').toUpperCase();
    const statusColor = status === 'PAID' ? rgb(0.1, 0.6, 0.2) : grayColor;
    drawText(status, margin + 70, cursorY, helveticaBold, 10, statusColor);

    cursorY -= 25;
    drawLine(cursorY);
    cursorY -= 30;

    // ==========================================
    // 3. BILL TO (PATIENT)
    // ==========================================
    drawText('BILL TO', margin, cursorY, helveticaBold, 12, grayColor);
    cursorY -= 20;
    
    drawText(patient.fullName || 'Unknown Patient', margin, cursorY, helveticaBold, 12, darkColor);
    cursorY -= 15;
    
    if (patient.phone) {
      drawText(patient.phone, margin, cursorY, helvetica, 10, darkColor);
      cursorY -= 15;
    }
    if (patient.email) {
      drawText(patient.email, margin, cursorY, helvetica, 10, darkColor);
      cursorY -= 15;
    }

    cursorY -= 10;
    drawLine(cursorY);
    cursorY -= 30;

    // ==========================================
    // 4. CONSULTATION DETAILS
    // ==========================================
    drawText('CONSULTATION DETAILS', margin, cursorY, helveticaBold, 12, grayColor);
    cursorY -= 20;

    // Table Header
    page.drawRectangle({
      x: margin,
      y: cursorY - 5,
      width: width - margin * 2,
      height: 20,
      color: rgb(0.95, 0.95, 0.95),
    });
    drawText('Plan', margin + 10, cursorY, helveticaBold, 10, darkColor);
    drawText('Description', margin + 180, cursorY, helveticaBold, 10, darkColor);
    drawText('Amount', width - margin - 60, cursorY, helveticaBold, 10, darkColor);
    cursorY -= 25;

    // Table Row
    const planName = plan?.name || 'Clinical Consultation';
    const planDesc = plan?.description || 'Nutrition consultation services';
    
    const currencyFormatter = new Intl.NumberFormat('en-IN', {
      style: 'decimal',
      minimumFractionDigits: 0,
    });
    const formatAmount = (amount: number) => `Rs. ${currencyFormatter.format(amount)}`;
    
    const amountStr = formatAmount(invoice.finalTotal || invoice.basePrice || 0);

    drawText(planName, margin + 10, cursorY, helvetica, 10, darkColor);
    
    // Simple text wrapping for description (rough approximation)
    const maxDescLength = 40;
    const descLines = [];
    let currentLine = '';
    const words = planDesc.split(' ');
    for (const word of words) {
      if ((currentLine + ' ' + word).length > maxDescLength) {
        descLines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = currentLine === '' ? word : currentLine + ' ' + word;
      }
    }
    if (currentLine) descLines.push(currentLine);

    for (let i = 0; i < descLines.length; i++) {
      drawText(descLines[i], margin + 180, cursorY - (i * 12), helvetica, 10, darkColor);
    }
    
    drawText(amountStr, width - margin - 60, cursorY, helvetica, 10, darkColor);
    
    cursorY -= (descLines.length * 12) + 20;
    drawLine(cursorY);
    cursorY -= 30;

    // ==========================================
    // 5. PAYMENT SUMMARY
    // ==========================================
    drawText('PAYMENT SUMMARY', margin, cursorY, helveticaBold, 12, grayColor);
    cursorY -= 20;

    let displayMethod = 'Not Available';
    if (invoice.paymentMethod || payment?.payment_method) {
      const rawMethod = invoice.paymentMethod || payment?.payment_method || '';
      const methodMap: Record<string, string> = {
        'cash': 'Cash',
        'upi': 'UPI',
        'bank_transfer': 'Bank Transfer',
        'card': 'Card'
      };
      displayMethod = methodMap[rawMethod.toLowerCase()] || rawMethod.toUpperCase();
    }

    drawText(`Payment Method:`, margin, cursorY, helveticaBold, 10, darkColor);
    drawText(displayMethod, margin + 100, cursorY, helvetica, 10, darkColor);
    cursorY -= 15;

    const paidDate = payment?.paid_at ? new Date(payment.paid_at).toLocaleDateString() : (invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : 'N/A');
    drawText(`Payment Date:`, margin, cursorY, helveticaBold, 10, darkColor);
    drawText(paidDate, margin + 100, cursorY, helvetica, 10, darkColor);
    cursorY -= 15;

    const reference = payment?.gateway_transaction_id || payment?.idempotency_key || invoice.paymentId || '-';
    drawText(`Reference:`, margin, cursorY, helveticaBold, 10, darkColor);
    drawText(reference.substring(0, 18) + (reference.length > 18 ? '...' : ''), margin + 100, cursorY, helvetica, 10, darkColor);

    // ==========================================
    // 6. TOTALS
    // ==========================================
    const totalY = cursorY + 30; // Align with Payment summary visually but on the right
    const rightColX = width - margin - 150;
    
    const finalTotal = invoice.finalTotal || invoice.basePrice || 0;
    const amountPaid = payment?.amount || finalTotal;
    const balanceDue = Math.max(0, finalTotal - amountPaid);

    drawText('Subtotal', rightColX, totalY, helvetica, 10, darkColor);
    drawText(formatAmount(finalTotal), width - margin - 60, totalY, helvetica, 10, darkColor);
    
    drawText('Amount Paid', rightColX, totalY - 15, helveticaBold, 10, darkColor);
    drawText(formatAmount(amountPaid), width - margin - 60, totalY - 15, helveticaBold, 10, darkColor);
    
    drawText('Balance Due', rightColX, totalY - 30, helveticaBold, 10, darkColor);
    drawText(formatAmount(balanceDue), width - margin - 60, totalY - 30, helveticaBold, 10, darkColor);

    cursorY -= 40;
    drawLine(cursorY);

    // ==========================================
    // 7. FOOTER
    // ==========================================
    cursorY -= 40;
    drawText('Thank you for choosing the clinic.', margin, cursorY, helvetica, 10, grayColor);
    cursorY -= 15;
    drawText('This is a computer-generated clinical invoice.', margin, cursorY, helvetica, 9, rgb(0.6, 0.6, 0.6));

    const pdfBytes = await pdfDoc.save();
    return pdfBytes;
  }
}
