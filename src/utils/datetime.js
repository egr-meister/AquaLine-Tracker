// Simple, stable date/time helpers. All strings are ISO-like:
//   date -> "YYYY-MM-DD"
//   time -> "HH:mm"
// Every function is defensive and never throws on invalid input.

// Return today's date as "YYYY-MM-DD".
export function todayDate() {
  return toDateString(new Date());
}

// Return current time as "HH:mm".
export function nowTime() {
  return toTimeString(new Date());
}

// Format a Date object to "YYYY-MM-DD". Falls back to a safe value.
export function toDateString(dateObj) {
  try {
    const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  } catch (e) {
    return '1970-01-01';
  }
}

// Format a Date object to "HH:mm".
export function toTimeString(dateObj) {
  try {
    const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${min}`;
  } catch (e) {
    return '12:00';
  }
}

// Validate a "YYYY-MM-DD" string.
export function isValidDate(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;
  // Confirm the calendar date is real (handles Feb 30 etc.).
  const d = new Date(year, month - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === month - 1 &&
    d.getDate() === day
  );
}

// Validate an "HH:mm" string.
export function isValidTime(value) {
  if (typeof value !== 'string') return false;
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

// Convert "HH:mm" to minutes since midnight. Safe fallback = 0.
export function timeToMinutes(value) {
  if (!isValidTime(value)) return 0;
  const [h, m] = value.split(':').map((n) => Number(n));
  return h * 60 + m;
}

// Parse a "YYYY-MM-DD" into a Date at local midnight. Falls back to today.
export function parseDate(value) {
  if (!isValidDate(value)) return new Date();
  const [y, m, d] = value.split('-').map((n) => Number(n));
  return new Date(y, m - 1, d);
}

// Add days to a "YYYY-MM-DD" string, returning a new "YYYY-MM-DD".
export function addDays(dateStr, amount) {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + Number(amount || 0));
  return toDateString(d);
}

// Day-of-week name for a date string. Falls back to "".
const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function weekdayName(dateStr) {
  if (!isValidDate(dateStr)) return '';
  return WEEKDAY_NAMES[parseDate(dateStr).getDay()] || '';
}

export function shortWeekday(dateStr) {
  const name = weekdayName(dateStr);
  return name ? name.slice(0, 3) : '--';
}

// Human friendly label like "Mon, Jul 3".
const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function friendlyDate(dateStr) {
  if (!isValidDate(dateStr)) return 'Unknown date';
  const d = parseDate(dateStr);
  const wd = shortWeekday(dateStr);
  const mon = MONTH_SHORT[d.getMonth()] || '';
  return `${wd}, ${mon} ${d.getDate()}`;
}

// Compare helper: is dateStr today?
export function isToday(dateStr) {
  return dateStr === todayDate();
}

// Return the Monday (week start) for a given date string.
export function weekStartMonday(dateStr) {
  const d = parseDate(dateStr);
  const day = d.getDay(); // 0 Sun .. 6 Sat
  const diff = day === 0 ? -6 : 1 - day; // shift back to Monday
  d.setDate(d.getDate() + diff);
  return toDateString(d);
}

// Build an array of the last N day strings ending today (oldest first).
export function lastNDays(n, endDateStr) {
  const end = isValidDate(endDateStr) ? endDateStr : todayDate();
  const out = [];
  const count = Math.max(1, Number(n || 7));
  for (let i = count - 1; i >= 0; i--) {
    out.push(addDays(end, -i));
  }
  return out;
}
