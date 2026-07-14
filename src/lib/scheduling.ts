import { readDb, DatabaseSchema } from './db';

export interface GeneratedSlot {
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  totalCapacity: number;
  bookedCount: number;
  available: number;
  isLunch: boolean;
  isBlocked: boolean; // By explicit override
  status: 'AVAILABLE' | 'FULL' | 'UNAVAILABLE' | 'LUNCH';
}

/**
 * Utility: Convert HH:mm to minutes since midnight for easy math
 */
export function timeToMins(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Utility: Convert minutes since midnight to HH:mm
 */
export function minsToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Main Scheduling Engine Algorithm.
 * Dynamically computes all slots for a given date.
 */
export function generateSlotsForDate(dateStr: string, db: DatabaseSchema): GeneratedSlot[] {
  console.log("[RUNTIME DIAGNOSTIC] generateSlotsForDate() - typeof db:", typeof db);
  console.log("[RUNTIME DIAGNOSTIC] generateSlotsForDate() - db === undefined:", db === undefined);
  console.log("[RUNTIME DIAGNOSTIC] generateSlotsForDate() - db?.settings exists:", db?.settings !== undefined);
  console.log("[RUNTIME DIAGNOSTIC] generateSlotsForDate() - db?.settings?.workingDays exists:", db?.settings?.workingDays !== undefined);

  // dateStr is 'YYYY-MM-DD', which JavaScript parses as UTC midnight.
  // Therefore, we must use getUTCDay() to get the correct day of the week.
  const dateObj = new Date(dateStr);
  const dayOfWeek = dateObj.getUTCDay();

  const daySettings = db.settings.workingDays[dayOfWeek];
  
  // 1. Check if it's a non-working day
  if (!daySettings || !daySettings.enabled) {
    return [];
  }

  // 2. Check for Full Day, Holiday, or Vacation Overrides
  const isOverridden = db.overrides.some(o => {
    if (o.status && o.status !== 'Active') return false; // Ignore cancelled/completed overrides
    if ((o.type === 'SINGLE_DAY' || o.type === 'HOLIDAY') && o.startDate === dateStr) return true;
    if (o.type === 'VACATION' && o.endDate) {
      return dateStr >= o.startDate && dateStr <= o.endDate;
    }
    return false;
  });

  if (isOverridden) {
    return []; // Completely blocked out
  }

  // 3. Generate 1-Hour public blocks
  const startMins = timeToMins(daySettings.startTime);
  const endMins = timeToMins(daySettings.endTime);
  const blockDuration = 60; // Public slots are always 60 minutes
  
  const lunchStart = db.settings.lunchBreakEnabled ? timeToMins(db.settings.lunchStartTime) : -1;
  const lunchEnd = db.settings.lunchBreakEnabled ? timeToMins(db.settings.lunchEndTime) : -1;

  const activeAppointments = db.appointments.filter(
    a => a.date === dateStr && a.status !== 'Cancelled'
  );

  const blockedSlots = db.overrides.filter(
    o => o.type === 'SINGLE_SLOT' && o.startDate === dateStr && (!o.status || o.status === 'Active')
  );

  // Time calculations for booking buffer
  const now = new Date();
  const isToday = (
    dateObj.getUTCFullYear() === now.getFullYear() &&
    dateObj.getUTCMonth() === now.getMonth() &&
    dateObj.getUTCDate() === now.getDate()
  );
  
  // Calculate current minutes since midnight + the buffer
  const currentMinsPlusBuffer = isToday 
    ? (now.getHours() * 60) + now.getMinutes() + (db.settings.bookingBufferMinutes || 30)
    : -1;

  const slots: GeneratedSlot[] = [];
  
  for (let current = startMins; current + blockDuration <= endMins; current += blockDuration) {
    const slotStartStr = minsToTime(current);
    const slotEndStr = minsToTime(current + blockDuration);

    // Is it in the past or within the booking buffer?
    if (isToday && current < currentMinsPlusBuffer) {
      slots.push({
        startTime: slotStartStr,
        endTime: slotEndStr,
        totalCapacity: 0,
        bookedCount: 0,
        available: 0,
        isLunch: false,
        isBlocked: true,
        status: 'UNAVAILABLE'
      });
      continue;
    }

    // Is it during lunch? (Exclude if the block overlaps lunch)
    const crossesLunch = db.settings.lunchBreakEnabled && (
      (current >= lunchStart && current < lunchEnd) || 
      (current + blockDuration > lunchStart && current + blockDuration <= lunchEnd)
    );

    if (crossesLunch) {
      slots.push({
        startTime: slotStartStr,
        endTime: slotEndStr,
        totalCapacity: 0,
        bookedCount: 0,
        available: 0,
        isLunch: true,
        isBlocked: false,
        status: 'LUNCH'
      });
      continue;
    }

    // Is it explicitly blocked by Admin?
    const isBlocked = blockedSlots.some(
      b => b.startTime === slotStartStr && b.endTime === slotEndStr
    );

    if (isBlocked) {
      slots.push({
        startTime: slotStartStr,
        endTime: slotEndStr,
        totalCapacity: 0,
        bookedCount: 0,
        available: 0,
        isLunch: false,
        isBlocked: true,
        status: 'UNAVAILABLE'
      });
      continue;
    }

    // Calculate Dynamic Capacity based on Consultation Duration
    const totalCapacity = Math.floor(60 / db.settings.consultationDuration);

    // Calculate Bookings (count appointments whose start time falls within this hour block)
    const bookedCount = activeAppointments.filter(
      a => {
        const appMins = timeToMins(a.startTime);
        return appMins >= current && appMins < current + blockDuration;
      }
    ).length;

    const available = Math.max(0, totalCapacity - bookedCount);

    slots.push({
      startTime: slotStartStr,
      endTime: slotEndStr,
      totalCapacity,
      bookedCount,
      available,
      isLunch: false,
      isBlocked: false,
      status: available > 0 ? 'AVAILABLE' : 'FULL'
    });
  }

  return slots;
}

/**
 * Checks if a specific date has any available slots.
 */
export function isDateAvailable(dateStr: string, db: DatabaseSchema): boolean {
  const slots = generateSlotsForDate(dateStr, db);
  return slots.some(s => s.status === 'AVAILABLE');
}

/**
 * Returns month status for the calendar UI.
 * Returns map of date (YYYY-MM-DD) -> 'AVAILABLE' | 'PARTIAL' | 'FULL' | 'UNAVAILABLE' | 'HOLIDAY'
 */
export function getMonthStatus(year: number, month: number, db: DatabaseSchema): Record<string, string> {
  console.log("[RUNTIME DIAGNOSTIC] getMonthStatus() - Received db:", db !== undefined ? "Object" : "undefined");
  const statusMap: Record<string, string> = {};
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    
    // Check historical
    const today = new Date();
    // Compare YYYY-MM-DD strictly
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    if (dateStr < todayStr) {
      statusMap[dateStr] = 'UNAVAILABLE';
      continue;
    }

    const slots = generateSlotsForDate(dateStr, db);
    
    if (slots.length === 0) {
      statusMap[dateStr] = 'HOLIDAY'; // Covers weekends off and Vacations/Single Day blocks
      continue;
    }

    const bookableSlots = slots.filter(s => s.status !== 'LUNCH' && s.status !== 'UNAVAILABLE');
    const fullSlots = bookableSlots.filter(s => s.status === 'FULL');

    if (bookableSlots.length === 0) {
      statusMap[dateStr] = 'HOLIDAY';
    } else if (fullSlots.length === bookableSlots.length) {
      statusMap[dateStr] = 'FULL';
    } else if (fullSlots.length > 0 || slots.some(s => s.bookedCount > 0)) {
      statusMap[dateStr] = 'PARTIAL';
    } else {
      statusMap[dateStr] = 'AVAILABLE';
    }
  }

  return statusMap;
}
