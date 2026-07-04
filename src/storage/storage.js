// Local storage layer built on AsyncStorage.
// All data lives on the device only. No network, no cloud, no accounts.
//
// The single stored object shape:
// {
//   entries: WaterEntry[],
//   settings: {
//     onboardingCompleted: boolean,
//     dailyGoalMl: number,
//     compactMode: boolean,
//     reminders: ReminderSettings
//   }
// }

import AsyncStorage from '@react-native-async-storage/async-storage';

import { defaultReminderSettings, normalizeReminderSettings } from '../utils/reminders';
import { safeSection } from '../utils/timeline';
import { isValidDate, isValidTime } from '../utils/datetime';

export const STORAGE_KEY = '@aqualine_tracker/app_data_v1';

export const DEFAULT_GOAL_ML = 2000;

// The default app data used when storage is empty or corrupted.
export function getDefaultAppData() {
  return {
    entries: [],
    settings: {
      onboardingCompleted: false,
      dailyGoalMl: DEFAULT_GOAL_ML,
      compactMode: false,
      reminders: { ...defaultReminderSettings },
    },
  };
}

// Guarantee a valid entry object. Returns null if the entry is unusable.
export function normalizeEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const id =
    typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : generateId();
  const date = isValidDate(raw.date) ? raw.date : null;
  if (!date) return null; // an entry with no valid date cannot be placed on a timeline

  const time = isValidTime(raw.time) ? raw.time : '12:00';
  const amountRaw = Number(raw.amountMl);
  const amountMl = isFinite(amountRaw) && amountRaw > 0 ? amountRaw : 0;
  const label = typeof raw.label === 'string' ? raw.label : '';
  const section = safeSection(raw.section, time);
  const createdAt =
    typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString();
  const updatedAt =
    typeof raw.updatedAt === 'string' ? raw.updatedAt : createdAt;

  return { id, date, time, amountMl, label, section, createdAt, updatedAt };
}

// Merge loaded data with defaults, guarding against missing / corrupt fields.
export function normalizeAppData(raw) {
  const base = getDefaultAppData();
  if (!raw || typeof raw !== 'object') return base;

  const entriesInput = Array.isArray(raw.entries) ? raw.entries : [];
  const entries = entriesInput
    .map((e) => normalizeEntry(e))
    .filter((e) => e !== null);

  const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const goalNum = Number(s.dailyGoalMl);
  const dailyGoalMl = isFinite(goalNum) && goalNum > 0 ? goalNum : DEFAULT_GOAL_ML;

  return {
    entries,
    settings: {
      onboardingCompleted:
        typeof s.onboardingCompleted === 'boolean' ? s.onboardingCompleted : false,
      dailyGoalMl,
      compactMode: typeof s.compactMode === 'boolean' ? s.compactMode : false,
      reminders: normalizeReminderSettings(s.reminders),
    },
  };
}

// Load app data. Never throws; returns defaults on any error.
export async function loadAppData() {
  try {
    const rawString = await AsyncStorage.getItem(STORAGE_KEY);
    if (!rawString) {
      return getDefaultAppData();
    }
    let parsed = null;
    try {
      parsed = JSON.parse(rawString);
    } catch (parseError) {
      // Corrupted JSON -> fall back to defaults safely.
      return getDefaultAppData();
    }
    return normalizeAppData(parsed);
  } catch (e) {
    return getDefaultAppData();
  }
}

// Save app data. Never throws.
export async function saveAppData(appData) {
  try {
    const normalized = normalizeAppData(appData);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch (e) {
    return false;
  }
}

// Remove all stored data (used by "Reset all local data").
export async function clearAllData() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (e) {
    return false;
  }
}

// Simple unique id generator (no external deps).
export function generateId() {
  const rand = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `w_${time}_${rand}`;
}
