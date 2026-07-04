// Central app-data store. Loads from AsyncStorage on mount and exposes
// safe actions. All mutations persist locally. Every action is defensive.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  DEFAULT_GOAL_ML,
  clearAllData,
  generateId,
  getDefaultAppData,
  loadAppData,
  normalizeEntry,
  saveAppData,
} from '../storage/storage';
import { defaultReminderSettings, normalizeReminderSettings } from '../utils/reminders';
import { safeSection } from '../utils/timeline';
import { isValidDate, isValidTime } from '../utils/datetime';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [appData, setAppData] = useState(getDefaultAppData());
  const [loading, setLoading] = useState(true);

  // Load once on mount.
  useEffect(() => {
    let active = true;
    (async () => {
      const data = await loadAppData();
      if (active) {
        setAppData(data);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist helper: update state and save. Accepts an updater function.
  const persist = useCallback((updater) => {
    setAppData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      // Fire and forget save; saveAppData never throws.
      saveAppData(next);
      return next;
    });
  }, []);

  // ----- Entry actions -----

  const addEntry = useCallback(
    ({ date, time, amountMl, label }) => {
      const nowIso = new Date().toISOString();
      const safeTime = isValidTime(time) ? time : '12:00';
      const entry = normalizeEntry({
        id: generateId(),
        date: isValidDate(date) ? date : null,
        time: safeTime,
        amountMl: Number(amountMl),
        label: typeof label === 'string' ? label.trim() : '',
        section: safeSection(undefined, safeTime),
        createdAt: nowIso,
        updatedAt: nowIso,
      });
      if (!entry) return null;
      persist((prev) => ({
        ...prev,
        entries: [...(prev?.entries ?? []), entry],
      }));
      return entry;
    },
    [persist]
  );

  const updateEntry = useCallback(
    (id, changes) => {
      if (!id) return;
      persist((prev) => {
        const list = prev?.entries ?? [];
        const exists = list.some((e) => e?.id === id);
        if (!exists) return prev; // do not crash if entry no longer exists
        const nextEntries = list.map((e) => {
          if (e?.id !== id) return e;
          const merged = {
            ...e,
            ...changes,
            updatedAt: new Date().toISOString(),
          };
          // Recalculate section from (possibly new) time.
          merged.section = safeSection(undefined, merged.time);
          const normalized = normalizeEntry(merged);
          return normalized || e;
        });
        return { ...prev, entries: nextEntries };
      });
    },
    [persist]
  );

  const deleteEntry = useCallback(
    (id) => {
      if (!id) return;
      persist((prev) => ({
        ...prev,
        entries: (prev?.entries ?? []).filter((e) => e?.id !== id),
      }));
    },
    [persist]
  );

  // Remove all entries for a given date (reset day). Keeps settings and other days.
  const resetDay = useCallback(
    (date) => {
      if (!isValidDate(date)) return;
      persist((prev) => ({
        ...prev,
        entries: (prev?.entries ?? []).filter((e) => e?.date !== date),
      }));
    },
    [persist]
  );

  // Delete all water records but keep settings.
  const deleteAllEntries = useCallback(() => {
    persist((prev) => ({ ...prev, entries: [] }));
  }, [persist]);

  // ----- Settings actions -----

  const setDailyGoal = useCallback(
    (goalMl) => {
      const value = Number(goalMl);
      const safe = isFinite(value) && value > 0 ? value : DEFAULT_GOAL_ML;
      persist((prev) => ({
        ...prev,
        settings: { ...(prev?.settings ?? {}), dailyGoalMl: safe },
      }));
    },
    [persist]
  );

  const resetGoalToDefault = useCallback(() => {
    persist((prev) => ({
      ...prev,
      settings: { ...(prev?.settings ?? {}), dailyGoalMl: DEFAULT_GOAL_ML },
    }));
  }, [persist]);

  const setReminders = useCallback(
    (patch) => {
      persist((prev) => {
        const current = normalizeReminderSettings(prev?.settings?.reminders);
        const next = normalizeReminderSettings({ ...current, ...(patch || {}) });
        return {
          ...prev,
          settings: { ...(prev?.settings ?? {}), reminders: next },
        };
      });
    },
    [persist]
  );

  const setCompactMode = useCallback(
    (value) => {
      persist((prev) => ({
        ...prev,
        settings: { ...(prev?.settings ?? {}), compactMode: !!value },
      }));
    },
    [persist]
  );

  const setOnboardingCompleted = useCallback(
    (value) => {
      persist((prev) => ({
        ...prev,
        settings: { ...(prev?.settings ?? {}), onboardingCompleted: !!value },
      }));
    },
    [persist]
  );

  // Wipe everything back to defaults.
  const resetAllData = useCallback(async () => {
    await clearAllData();
    setAppData(getDefaultAppData());
  }, []);

  // ----- Derived safe accessors -----
  const entries = appData?.entries ?? [];
  const settings = appData?.settings ?? {};
  const dailyGoalMl = Math.max(1, Number(settings?.dailyGoalMl ?? DEFAULT_GOAL_ML));
  const reminders = normalizeReminderSettings(settings?.reminders ?? defaultReminderSettings);
  const compactMode = !!settings?.compactMode;
  const onboardingCompleted = !!settings?.onboardingCompleted;

  const value = useMemo(
    () => ({
      loading,
      entries,
      settings,
      dailyGoalMl,
      reminders,
      compactMode,
      onboardingCompleted,
      // entry actions
      addEntry,
      updateEntry,
      deleteEntry,
      resetDay,
      deleteAllEntries,
      // settings actions
      setDailyGoal,
      resetGoalToDefault,
      setReminders,
      setCompactMode,
      setOnboardingCompleted,
      resetAllData,
    }),
    [
      loading,
      entries,
      settings,
      dailyGoalMl,
      reminders,
      compactMode,
      onboardingCompleted,
      addEntry,
      updateEntry,
      deleteEntry,
      resetDay,
      deleteAllEntries,
      setDailyGoal,
      resetGoalToDefault,
      setReminders,
      setCompactMode,
      setOnboardingCompleted,
      resetAllData,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

// Hook with a safe fallback so screens never crash if used outside provider.
export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    return {
      loading: true,
      entries: [],
      settings: {},
      dailyGoalMl: DEFAULT_GOAL_ML,
      reminders: { ...defaultReminderSettings },
      compactMode: false,
      onboardingCompleted: false,
      addEntry: () => null,
      updateEntry: () => {},
      deleteEntry: () => {},
      resetDay: () => {},
      deleteAllEntries: () => {},
      setDailyGoal: () => {},
      resetGoalToDefault: () => {},
      setReminders: () => {},
      setCompactMode: () => {},
      setOnboardingCompleted: () => {},
      resetAllData: async () => {},
    };
  }
  return ctx;
}

export default AppDataContext;
