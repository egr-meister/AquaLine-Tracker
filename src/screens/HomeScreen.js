// AquaLine Timeline Home — the main screen.
// Timeline-first layout: compact header, date label, thin goal strip,
// gentle reminder notes, Morning/Afternoon/Evening timeline blocks,
// quick-add amount chips, and small shortcut chips for history & weekly.

import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { useAppData } from '../context/AppDataContext';
import ProgressStrip from '../components/ProgressStrip';
import TimelineSection from '../components/TimelineSection';
import ReminderCard from '../components/ReminderCard';
import Chip from '../components/Chip';
import { colors, spacing, radius, fontSize } from '../theme';
import {
  entriesForDate,
  groupBySection,
  sectionTotals,
  dailyTotal,
  SECTIONS,
  formatMl,
} from '../utils/timeline';
import { buildReminderCards } from '../utils/reminders';
import { todayDate, nowTime, friendlyDate, isToday } from '../utils/datetime';

const QUICK_AMOUNTS = [150, 250, 330, 500];

export default function HomeScreen({ navigation }) {
  const { entries, dailyGoalMl, reminders } = useAppData();
  const [now, setNow] = useState({ date: todayDate(), time: nowTime() });

  // Refresh "now" each time the screen gains focus so reminders stay current.
  useFocusEffect(
    useCallback(() => {
      setNow({ date: todayDate(), time: nowTime() });
      return () => {};
    }, [])
  );

  const selectedDate = now.date;

  const dayEntries = useMemo(
    () => entriesForDate(entries, selectedDate),
    [entries, selectedDate]
  );
  const groups = useMemo(() => groupBySection(dayEntries), [dayEntries]);
  const totals = useMemo(() => sectionTotals(dayEntries), [dayEntries]);
  const totalMl = useMemo(() => dailyTotal(entries, selectedDate), [entries, selectedDate]);

  const reminderCards = useMemo(
    () =>
      buildReminderCards({
        entries,
        date: selectedDate,
        currentTime: now.time,
        isTodaySelected: isToday(selectedDate),
        dailyGoalMl,
        reminders,
      }),
    [entries, selectedDate, now.time, dailyGoalMl, reminders]
  );

  const goAdd = (section, amountMl) => {
    navigation.navigate('AddEditEntry', {
      mode: 'add',
      date: selectedDate,
      presetSection: section ?? null,
      presetAmountMl: amountMl ?? null,
    });
  };

  const editEntry = (entry) => {
    if (!entry?.id) return;
    navigation.navigate('AddEditEntry', { mode: 'edit', entryId: entry.id });
  };

  const isEmptyDay = dayEntries.length === 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Compact header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>AquaLine</Text>
          <Text style={styles.headerSub}>Manual timeline</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate('Settings')}
          style={({ pressed }) => [styles.gear, pressed && styles.pressed]}
          accessibilityLabel="Settings"
          accessibilityRole="button"
        >
          <Text style={styles.gearIcon}>⚙</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Date label + goal strip */}
        <View style={styles.topCard}>
          <View style={styles.dateRow}>
            <Text style={styles.dateLabel}>
              {isToday(selectedDate) ? 'Today' : friendlyDate(selectedDate)}
            </Text>
            <Text style={styles.dateSub}>{friendlyDate(selectedDate)}</Text>
          </View>
          <ProgressStrip totalMl={totalMl} goalMl={dailyGoalMl} />
          <Text style={styles.addByTime}>Add water by time</Text>
        </View>

        {/* Reminder notes */}
        {reminderCards.length > 0 ? (
          <View style={styles.reminders}>
            {reminderCards.map((c) => (
              <ReminderCard key={c.id} text={c.text} />
            ))}
          </View>
        ) : null}

        {/* Quick add amount chips */}
        <View style={styles.quickCard}>
          <Text style={styles.quickTitle}>Quick add for now</Text>
          <View style={styles.chipRow}>
            {QUICK_AMOUNTS.map((amt) => (
              <Chip
                key={amt}
                label={`${amt} ml`}
                tone="accent"
                onPress={() => goAdd(null, amt)}
              />
            ))}
            <Chip label="Custom…" onPress={() => goAdd(null, null)} />
          </View>
        </View>

        {/* Empty state */}
        {isEmptyDay ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No water entries today.</Text>
            <Text style={styles.emptyBody}>Add a drink to your timeline.</Text>
          </View>
        ) : null}

        {/* The vertical daily timeline */}
        <View style={styles.timeline}>
          {SECTIONS.map((section) => (
            <TimelineSection
              key={section}
              section={section}
              entries={groups[section]}
              totalMl={totals[section]}
              onEditEntry={editEntry}
              onQuickAdd={(sec) => goAdd(sec, null)}
            />
          ))}
        </View>

        {/* Shortcut chips */}
        <View style={styles.shortcutRow}>
          <Pressable
            onPress={() => navigation.navigate('WeeklyChart')}
            style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
          >
            <Text style={styles.shortcutIcon}>▁▃▅▂▆</Text>
            <Text style={styles.shortcutText}>Weekly chart</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('History')}
            style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
          >
            <Text style={styles.shortcutIcon}>▤</Text>
            <Text style={styles.shortcutText}>History by date</Text>
          </Pressable>
        </View>

        <Text style={styles.footNote}>
          Total today: {formatMl(totalMl)} · Manual entries only
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  brand: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  headerSub: {
    fontSize: fontSize.xs,
    color: colors.accent,
    fontWeight: '600',
    marginTop: 1,
  },
  gear: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  gearIcon: {
    fontSize: 18,
    color: colors.textSecondary,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  topCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  dateLabel: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  dateSub: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  addByTime: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  reminders: {
    marginBottom: spacing.sm,
  },
  quickCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  quickTitle: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  emptyCard: {
    backgroundColor: colors.timelineCard,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyBody: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  timeline: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  shortcutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shortcut: {
    flex: 1,
    backgroundColor: colors.timelineCard,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginHorizontal: spacing.xs,
    alignItems: 'center',
  },
  shortcutIcon: {
    fontSize: fontSize.lg,
    color: colors.markerDeep,
    marginBottom: spacing.xs,
  },
  shortcutText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  footNote: {
    textAlign: 'center',
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
  pressed: {
    opacity: 0.7,
  },
});
