// Validation helpers for water entries and goals.
// Every validator returns a friendly message string, or null if valid.

import { isValidDate, isValidTime } from './datetime';

export const MAX_ENTRY_ML = 5000;
export const MAX_GOAL_ML = 10000;

// Validate an amount for a single water entry.
export function validateAmount(raw) {
  const value = Number(raw);
  if (raw === '' || raw === null || raw === undefined || !isFinite(value)) {
    return 'Enter an amount in millilitres.';
  }
  if (value <= 0) {
    return 'Amount must be greater than 0 ml.';
  }
  if (value > MAX_ENTRY_ML) {
    return `Amount must not exceed ${MAX_ENTRY_ML} ml per entry.`;
  }
  return null;
}

export function validateDate(raw) {
  if (!isValidDate(raw)) {
    return 'Use a valid date in YYYY-MM-DD format.';
  }
  return null;
}

export function validateTime(raw) {
  if (!isValidTime(raw)) {
    return 'Use a valid time in HH:mm format.';
  }
  return null;
}

export function validateGoal(raw) {
  const value = Number(raw);
  if (raw === '' || raw === null || raw === undefined || !isFinite(value)) {
    return 'Enter a goal in millilitres.';
  }
  if (value <= 0) {
    return 'Goal must be greater than 0 ml.';
  }
  if (value > MAX_GOAL_ML) {
    return `Goal should not exceed ${MAX_GOAL_ML} ml.`;
  }
  return null;
}

// Validate a full entry form. Returns { valid, errors } where errors is a map.
export function validateEntryForm({ date, time, amountMl }) {
  const errors = {};
  const dateErr = validateDate(date);
  if (dateErr) errors.date = dateErr;
  const timeErr = validateTime(time);
  if (timeErr) errors.time = timeErr;
  const amountErr = validateAmount(amountMl);
  if (amountErr) errors.amountMl = amountErr;
  return { valid: Object.keys(errors).length === 0, errors };
}
