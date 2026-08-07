/**
 * Lightweight server-side lockout mechanism for brute-force protection.
 * Can be swapped with Redis in the future without changing auth logic.
 */

interface LockoutState {
  failedAttempts: number;
  lockoutLevel: number;
  lockoutUntil: number | null;
}

// In-memory store for single admin account
const adminLockoutState: LockoutState = {
  failedAttempts: 0,
  lockoutLevel: 0,
  lockoutUntil: null,
};

const MAX_FAILED_ATTEMPTS = 5;

export function checkLockout(): { locked: boolean; message?: string } {
  const now = Date.now();

  if (adminLockoutState.lockoutUntil && now < adminLockoutState.lockoutUntil) {
    let durationMinutes = 10;
    if (adminLockoutState.lockoutLevel === 1) durationMinutes = 1;
    else if (adminLockoutState.lockoutLevel === 2) durationMinutes = 5;
    else if (adminLockoutState.lockoutLevel === 3) durationMinutes = 7;

    return {
      locked: true,
      message: `Too many failed login attempts.\n\nPlease try again in ${durationMinutes} minute${durationMinutes > 1 ? 's' : ''}.`
    };
  }

  // If lockout has expired, reset failedAttempts so counting starts from zero.
  // We do NOT reset lockoutLevel here.
  if (adminLockoutState.lockoutUntil && now >= adminLockoutState.lockoutUntil) {
    adminLockoutState.lockoutUntil = null;
    adminLockoutState.failedAttempts = 0;
  }

  return { locked: false };
}

export function recordFailedAttempt(): void {
  adminLockoutState.failedAttempts += 1;

  if (adminLockoutState.failedAttempts >= MAX_FAILED_ATTEMPTS) {
    adminLockoutState.lockoutLevel += 1;
    
    let durationMinutes = 10;
    if (adminLockoutState.lockoutLevel === 1) durationMinutes = 1;
    else if (adminLockoutState.lockoutLevel === 2) durationMinutes = 5;
    else if (adminLockoutState.lockoutLevel === 3) durationMinutes = 7;

    adminLockoutState.lockoutUntil = Date.now() + durationMinutes * 60 * 1000;
  }
}

export function resetLockout(): void {
  adminLockoutState.failedAttempts = 0;
  adminLockoutState.lockoutLevel = 0;
  adminLockoutState.lockoutUntil = null;
}
