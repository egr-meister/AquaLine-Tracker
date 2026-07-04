// In-app reminder logic ONLY.
// These reminders are shown as calm cards inside the app while it is open.
// They do NOT use Android notifications, background services, or alarms.

import { timeToMinutes } from './datetime';
import { sectionTotals, dailyTotal } from './timeline';

export const defaultReminderSettings = {
  enabled: true,
  morningEnabled: true,
  afternoonEnabled: true,
  eveningEnabled: true,
};

// Merge stored reminder settings with defaults, guarding every field.
export function normalizeReminderSettings(input) {
  const r = input && typeof input === 'object' ? input : {};
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : defaultReminderSettings.enabled,
    morningEnabled:
      typeof r.morningEnabled === 'boolean'
        ? r.morningEnabled
        : defaultReminderSettings.morningEnabled,
    afternoonEnabled:
      typeof r.afternoonEnabled === 'boolean'
        ? r.afternoonEnabled
        : defaultReminderSettings.afternoonEnabled,
    eveningEnabled:
      typeof r.eveningEnabled === 'boolean'
        ? r.eveningEnabled
        : defaultReminderSettings.eveningEnabled,
  };
}

// Build a list of gentle reminder cards for TODAY based on the timeline,
// section progress, current time, and the daily goal.
//
// Params:
//   entries       - full entries array
//   date          - "YYYY-MM-DD" (the selected day; reminders only for today)
//   currentTime   - "HH:mm" current time
//   isTodaySelected - boolean, only show reminders for today's timeline
//   dailyGoalMl   - number goal
//   reminders     - reminder settings object
//
// Returns an array of { id, tone, text } (tone: 'section' | 'goal').
export function buildReminderCards({
  entries,
  date,
  currentTime,
  isTodaySelected,
  dailyGoalMl,
  reminders,
}) {
  const settings = normalizeReminderSettings(reminders);
  if (!settings.enabled) return [];
  if (!isTodaySelected) return [];

  const cards = [];
  const minutesNow = timeToMinutes(currentTime);
  const dayEntries = (Array.isArray(entries) ? entries : []).filter(
    (e) => e && e.date === date
  );
  const totals = sectionTotals(dayEntries);

  // Morning empty after 11:00
  if (settings.morningEnabled && totals.Morning <= 0 && minutesNow >= 11 * 60) {
    cards.push({
      id: 'rem-morning',
      tone: 'section',
      text: 'Morning timeline is empty. Add a drink if you had one.',
    });
  }

  // Afternoon empty after 16:00
  if (settings.afternoonEnabled && totals.Afternoon <= 0 && minutesNow >= 16 * 60) {
    cards.push({
      id: 'rem-afternoon',
      tone: 'section',
      text: 'Afternoon has no water entries yet.',
    });
  }

  // Evening empty after 20:00
  if (settings.eveningEnabled && totals.Evening <= 0 && minutesNow >= 20 * 60) {
    cards.push({
      id: 'rem-evening',
      tone: 'section',
      text: 'Add any evening drinks you missed.',
    });
  }

  // Below goal
  const total = dailyTotal(entries, date);
  const goal = Math.max(1, Number(dailyGoalMl) || 2000);
  if (total < goal) {
    cards.push({
      id: 'rem-goal',
      tone: 'goal',
      text: 'You can still add today’s drinks manually.',
    });
  }

  return cards;
}
