import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/security';
import { cookies } from 'next/headers';
import { DatabaseService } from '@/lib/services/DatabaseService';
import { InvoicePdfService } from '@/lib/services/InvoicePdfService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Authenticate Admin (API Safe)
    const cookieStore = await cookies();
    const token = cookieStore.get('admin_session')?.value;
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payloadStr = await verifySession(token);
    if (!payloadStr) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const resolvedParams = await params;
    const invoiceId = resolvedParams.id;

    if (!invoiceId) {
      return new NextResponse('Missing invoice ID', { status: 400 });
    }

    // 2. Retrieve Invoice
    const invoice = await DatabaseService.invoices.findById(invoiceId);
    if (!invoice) {
      return new NextResponse('Invoice not found', { status: 404 });
    }

    // 3. Retrieve Associated Records
    // Need to handle potential missing relations gracefully
    const patient = await DatabaseService.patients.findById(invoice.patientId);
    if (!patient) {
      return new NextResponse('Associated patient not found', { status: 404 });
    }

    let payment = null;
    if (invoice.paymentId) {
      payment = await DatabaseService.payments.findById(invoice.paymentId);
    }

    let plan = null;
    if (invoice.planId) {
      plan = await DatabaseService.packages.findById(invoice.planId);
    }

    // 4. Generate PDF Document
    const pdfBytes = await InvoicePdfService.generateInvoice(
      invoice,
      payment || null,
      patient,
      plan || null
    );

    // 5. Construct Response
    const searchParams = request.nextUrl.searchParams;
    const isDownload = searchParams.get('download') === 'true';
    
    // Safely encode filename
    const safeInvoiceNumber = (invoice.invoiceNumber ?? 'Historical-Invoice').replace(/[^a-zA-Z0-9-]/g, '') || 'Historical-Invoice';
    const filename = `Invoice_${safeInvoiceNumber}.pdf`;
    const disposition = isDownload ? `attachment; filename="${filename}"` : `inline; filename="${filename}"`;

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': disposition,
        'Content-Length': pdfBytes.length.toString(),
      },
    });

  } catch (error) {
    console.error('[API] Invoice PDF generation error:', error);
    
    // Re-throw Next.js redirects (though we shouldn't have any here anymore)
    if (error instanceof Error && error.message.includes('NEXT_REDIRECT')) {
      throw error;
    }
    
    return new NextResponse('Internal Server Error while generating invoice.', { status: 500 });
  }
}
