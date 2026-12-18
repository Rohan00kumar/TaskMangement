// Dynamic date & real-time countdown utilities

/**
 * Parses YYYY-MM-DD strings into a local Date without UTC day-shift bugs.
 */
export const parseLocalDate = (dateStr) => {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d) {
      return dt;
    }
    return null;
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Returns a local ISO date string (YYYY-MM-DD) offset by `days` from today.
 */
export const getRelativeDate = (days = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * Calculate difference in calendar days from today.
 * Positive = future, 0 = today, Negative = past
 */
export const getDaysDiff = (dateStr) => {
  const target = parseLocalDate(dateStr);
  if (!target) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  const diffTime = target - today;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Real-time countdown down to the second for a target YYYY-MM-DD date (end of day for deadlines, start of day for exams).
 */
export const getLiveCountdown = (dateStr, nowMs = Date.now(), endOfDay = false) => {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-').map(Number);
    const target = endOfDay
      ? new Date(y, m - 1, d, 23, 59, 59, 999)
      : new Date(y, m - 1, d, 9, 0, 0, 0);
    return formatDiffMs(target.getTime() - nowMs);
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return formatDiffMs(parsed.getTime() - nowMs);
};

function formatDiffMs(diffMs) {
  if (diffMs <= 0) {
    return { totalMs: diffMs, days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true, label: 'Concluded' };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  let label = '';
  if (days > 0) {
    label = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
  } else {
    label = `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }

  return { totalMs: diffMs, days, hours, minutes, seconds, isPast: false, label };
}

/**
 * Check if an application registration window is currently live (open right now).
 */
export const isRegistrationLive = (regStart, regEnd) => {
  if (!regEnd) return false;
  const daysToEnd = getDaysDiff(regEnd);
  if (daysToEnd === null || daysToEnd < 0) return false;

  if (regStart) {
    const daysToStart = getDaysDiff(regStart);
    if (daysToStart !== null && daysToStart > 0) return false;
  }

  return true;
};

/**
 * Compute real-time registration state combining schedule dates and user completion status.
 */
export const getRegistrationState = (regStart, regEnd, registrationCompleted = false, nowMs = Date.now()) => {
  if (registrationCompleted) {
    return { state: 'completed', label: 'Registration Completed', shortLabel: 'Applied', tone: 'green' };
  }

  const startDiff = getDaysDiff(regStart);
  const endDiff = getDaysDiff(regEnd);
  const liveEnd = getLiveCountdown(regEnd, nowMs, true);

  if (startDiff !== null && startDiff > 0) {
    return { state: 'upcoming', label: `Opens in ${startDiff}d`, shortLabel: `Opens ${startDiff}d`, tone: 'purple' };
  }
  if (endDiff !== null && endDiff >= 0) {
    return {
      state: 'open',
      label: endDiff === 0 ? `Closes Today (${liveEnd?.label || ''})` : `Form Open (${liveEnd?.label || `${endDiff}d left`})`,
      shortLabel: endDiff === 0 ? 'Closes Today' : `${endDiff}d left`,
      tone: 'coral'
    };
  }
  if (endDiff !== null && endDiff < 0) {
    return { state: 'closed', label: 'Registration Closed', shortLabel: 'Closed', tone: 'muted' };
  }
  return { state: 'pending', label: 'Registration Pending', shortLabel: 'Pending', tone: 'purple' };
};

/**
 * Cleanly format date without bullets or confusing symbols.
 */
export const formatDisplayDate = (dateStr) => {
  if (!dateStr) return 'TBA';
  const d = parseLocalDate(dateStr);
  if (!d) return dateStr;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};
