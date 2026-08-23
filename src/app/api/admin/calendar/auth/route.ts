import { NextResponse } from 'next/server';
import { requireAdmin } from '@/app/actions/auth';
import { ClinicCalendarService } from '@/lib/services/ClinicCalendarService';

export async function GET(request: Request) {
  // Ensure only admins can trigger clinic calendar auth
  try {
    await requireAdmin();
  } catch (err) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const authUrl = ClinicCalendarService.getAuthorizationUrl();
  return NextResponse.redirect(authUrl);
}
