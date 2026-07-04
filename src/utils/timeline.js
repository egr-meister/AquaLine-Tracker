// Timeline section logic: Morning / Afternoon / Evening.
// Ranges:
//   Morning:   05:00 - 11:59  (and anything before 05:00 is safely Morning)
//   Afternoon: 12:00 - 17:59
//   Evening:   18:00 - 23:59  (and anything after 23:59 is safely Evening)

import { timeToMinutes, isValidTime } from './datetime';

export const SECTIONS = ['Morning', 'Afternoon', 'Evening'];

export const SECTION_META = {
  Morning: { label: 'Morning', range: '05:00 – 11:59', defaultTime: '08:00' },
  Afternoon: { label: 'Afternoon', range: '12:00 – 17:59', defaultTime: '13:00' },
  Evening: { label: 'Evening', range: '18:00 – 23:59', defaultTime: '20:00' },
};

// Derive the section from an "HH:mm" time string. Safe fallback: Morning.
export function getSectionFromTime(time) {
  if (!isValidTime(time)) return 'Morning';
  const minutes = timeToMinutes(time);
  // Afternoon window
  if (minutes >= 12 * 60 && minutes < 18 * 60) return 'Afternoon';
  // Evening window (18:00 onward)
  if (minutes >= 18 * 60) return 'Evening';
  // Everything else (00:00 - 11:59) is Morning
  return 'Morning';
}

// Normalize a possibly-missing section to a valid one.
export function safeSection(section, time) {
  if (SECTIONS.includes(section)) return section;
  return getSectionFromTime(time ?? '12:00');
}

// Safe amount for a single entry (0..5000 clamp handled elsewhere for validation;
// here we only guarantee a non-negative number for totals).
export function safeAmount(amountMl) {
  const n = Number(amountMl);
  if (!isFinite(n) || n < 0) return 0;
  return n;
}

// Given an array of entries, return only those for a date, sorted by time.
export function entriesForDate(entries, date) {
  const list = Array.isArray(entries) ? entries : [];
  return list
    .filter((item) => item && item.date === date)
    .slice()
    .sort((a, b) => timeToMinutes(a?.time ?? '00:00') - timeToMinutes(b?.time ?? '00:00'));
}

// Group a day's entries by section, sorted by time within each section.
export function groupBySection(dayEntries) {
  const groups = { Morning: [], Afternoon: [], Evening: [] };
  const list = Array.isArray(dayEntries) ? dayEntries : [];
  list.forEach((item) => {
    if (!item) return;
    const section = safeSection(item.section, item.time);
    groups[section].push(item);
  });
  SECTIONS.forEach((s) => {
    groups[s].sort(
      (a, b) => timeToMinutes(a?.time ?? '00:00') - timeToMinutes(b?.time ?? '00:00')
    );
  });
  return groups;
}

// Section totals object for a day's entries.
export function sectionTotals(dayEntries) {
  const groups = groupBySection(dayEntries);
  return {
    Morning: sumEntries(groups.Morning),
    Afternoon: sumEntries(groups.Afternoon),
    Evening: sumEntries(groups.Evening),
  };
}

// Sum amounts for a list of entries.
export function sumEntries(list) {
  const arr = Array.isArray(list) ? list : [];
  return arr.reduce((sum, item) => sum + safeAmount(item?.amountMl ?? 0), 0);
}

// Daily total for a date.
export function dailyTotal(entries, date) {
  return sumEntries(entriesForDate(entries, date));
}

// Format ml as a friendly label. Large values shown in litres.
export function formatMl(ml) {
  const n = safeAmount(ml);
  return `${Math.round(n)} ml`;
}

export function formatLitres(ml) {
  const n = safeAmount(ml);
  return `${(n / 1000).toFixed(1)} L`;
}
