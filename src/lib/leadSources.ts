export const LEAD_SOURCES = [
  'Website Booking',
  'Website Intake',
  'Instagram',
  'WhatsApp',
  'Poster QR',
  'Clinic QR',
  'Google Business',
  'Google Search',
  'Referral',
  'Doctor Referral',
  'Walk-in',
  'Manual Entry',
  'Unknown'
] as const;

export type LeadSource = typeof LEAD_SOURCES[number];

export function isValidLeadSource(source: string): source is LeadSource {
  return LEAD_SOURCES.includes(source as LeadSource);
}

export function mapLeadSource(source?: string | null): LeadSource {
  if (!source) return 'Website Booking';
  
  // exact match
  if (isValidLeadSource(source)) return source;
  
  // normalize hyphens and lower case
  const lower = source.toLowerCase().replace(/-/g, ' ');
  const match = LEAD_SOURCES.find(s => s.toLowerCase() === lower);
  if (match) return match;
  
  // common fallbacks
  if (lower.includes('website')) return 'Website Booking';
  if (lower.includes('insta')) return 'Instagram';
  if (lower.includes('whatsapp')) return 'WhatsApp';
  if (lower.includes('google')) return 'Google Search'; // Updated default google fallback to Search
  
  return 'Unknown';
}
