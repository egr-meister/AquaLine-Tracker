// Day Detail — full timeline for one selected date.
// Shows total, goal progress, all entries by section, add/edit/delete,
// and a reset-day action with confirmation.

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import ProgressStrip from '../components/ProgressStrip';
import TimelineSection from '../components/TimelineSection';
import { PrimaryButton, DangerButton } from '../components/Buttons';
import { colors, spacing, radius, fontSize } from '../theme';
import {
  entriesForDate,
  groupBySection,
  sectionTotals,
  dailyTotal,
  SECTIONS,
} from '../utils/timeline';
import { todayDate, friendlyDate, isValidDate } from '../utils/datetime';

export default function DayDetailScreen({ route, navigation }) {
  const params = route?.params ?? {};
  const selectedDate = isValidDate(params.date) ? params.date : todayDate();

  const { entries, dailyGoalMl, resetDay } = useAppData();

  const dayEntries = useMemo(
    () => entriesForDate(entries, selectedDate),
    [entries, selectedDate]
  );
  const groups = useMemo(() => groupBySection(dayEntries), [dayEntries]);
  const totals = useMemo(() => sectionTotals(dayEntries), [dayEntries]);
  const totalMl = useMemo(() => dailyTotal(entries, selectedDate), [entries, selectedDate]);

  const goAdd = (section) => {
    navigation.navigate('AddEditEntry', {
      mode: 'add',
      date: selectedDate,
      presetSection: section ?? null,
    });
  };

  const editEntry = (entry) => {
    if (!entry?.id) return;
    navigation.navigate('AddEditEntry', { mode: 'edit', entryId: entry.id });
  };

  const handleReset = () => {
    Alert.alert(
      'Reset this day?',
      'This will remove all water entries for the selected day.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Day',
          style: 'destructive',
          onPress: () => resetDay(selectedDate),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topCard}>
          <Text style={styles.dateLabel}>{friendlyDate(selectedDate)}</Text>
          <Text style={styles.dateSub}>{selectedDate}</Text>
          <ProgressStrip totalMl={totalMl} goalMl={dailyGoalMl} />
        </View>

        <View style={styles.timeline}>
          {dayEntries.length === 0 ? (
            <Text style={styles.emptyText}>No entries for this day yet.</Text>
          ) : null}
          {SECTIONS.map((section) => (
            <TimelineSection
              key={section}
              section={section}
              entries={groups[section]}
              totalMl={totals[section]}
              onEditEntry={editEntry}
              onQuickAdd={(sec) => goAdd(sec)}
            />
          ))}
        </View>

        <PrimaryButton title="Add Entry" onPress={() => goAdd(null)} />
        <DangerButton
          title="Reset Day"
          onPress={handleReset}
          style={styles.resetBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: {
    padding: spacing.lg,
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
  dateLabel: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  dateSub: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  timeline: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginBottom: spacing.sm,
  },
  resetBtn: {
    marginTop: spacing.md,
  },
});
