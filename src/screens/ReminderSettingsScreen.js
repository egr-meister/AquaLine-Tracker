// Reminder Settings — in-app reminder cards only (no phone notifications).

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { ToggleRow } from '../components/Rows';
import { colors, spacing, radius, fontSize } from '../theme';

export default function ReminderSettingsScreen() {
  const { reminders, setReminders } = useAppData();

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            These are in-app reminder cards only. They do not send phone
            notifications. Reminders appear on your timeline while the app is
            open.
          </Text>
        </View>

        <ToggleRow
          title="Enable reminders"
          subtitle="Show gentle reminder notes on the home timeline."
          value={reminders.enabled}
          onValueChange={(v) => setReminders({ enabled: v })}
        />

        <Text style={styles.groupLabel}>Section reminders</Text>

        <ToggleRow
          title="Morning reminder"
          subtitle="If Morning has no entries after 11:00."
          value={reminders.morningEnabled}
          onValueChange={(v) => setReminders({ morningEnabled: v })}
          disabled={!reminders.enabled}
        />
        <ToggleRow
          title="Afternoon reminder"
          subtitle="If Afternoon has no entries after 16:00."
          value={reminders.afternoonEnabled}
          onValueChange={(v) => setReminders({ afternoonEnabled: v })}
          disabled={!reminders.enabled}
        />
        <ToggleRow
          title="Evening reminder"
          subtitle="If Evening has no entries after 20:00."
          value={reminders.eveningEnabled}
          onValueChange={(v) => setReminders({ eveningEnabled: v })}
          disabled={!reminders.enabled}
        />

        <Text style={styles.footNote}>
          AquaLine Tracker uses in-app reminder cards only. It does not request
          notification permission and does not run in the background.
        </Text>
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
  noteCard: {
    backgroundColor: colors.sandCard,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  noteText: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  groupLabel: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  footNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.lg,
    lineHeight: 18,
  },
});
