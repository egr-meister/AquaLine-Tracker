// Settings — shortcuts, toggles, data management, disclaimers, privacy.

import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { NavRow, ToggleRow } from '../components/Rows';
import { colors, spacing, radius, fontSize } from '../theme';
import { formatMl } from '../utils/timeline';
import { todayDate } from '../utils/datetime';

const APP_VERSION = '1.0.0';

export default function SettingsScreen({ navigation }) {
  const {
    dailyGoalMl,
    reminders,
    compactMode,
    setCompactMode,
    setOnboardingCompleted,
    resetDay,
    deleteAllEntries,
    resetAllData,
  } = useAppData();

  const remindersSummary = reminders.enabled ? 'On' : 'Off';

  const confirmResetToday = () => {
    Alert.alert(
      'Reset today?',
      'This will remove all water entries for today.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => resetDay(todayDate()),
        },
      ]
    );
  };

  const confirmDeleteAll = () => {
    Alert.alert(
      'Delete all water records?',
      'This removes every water entry from every day. Your goal and settings are kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete all',
          style: 'destructive',
          onPress: () => deleteAllEntries(),
        },
      ]
    );
  };

  const confirmResetAll = () => {
    Alert.alert(
      'Reset all local data?',
      'This clears all entries, goal, reminders, and settings, and returns the app to its first-launch state.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset everything',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
          },
        },
      ]
    );
  };

  const showOnboardingAgain = () => {
    setOnboardingCompleted(false);
    navigation.navigate('Onboarding');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.groupLabel}>Timeline</Text>
        <NavRow
          title="Daily goal"
          subtitle={`Currently ${formatMl(dailyGoalMl)}`}
          onPress={() => navigation.navigate('GoalSettings')}
        />
        <NavRow
          title="Reminders"
          subtitle={`In-app reminder cards · ${remindersSummary}`}
          onPress={() => navigation.navigate('ReminderSettings')}
        />
        <NavRow
          title="Weekly chart"
          subtitle="Your last 7 days"
          onPress={() => navigation.navigate('WeeklyChart')}
        />
        <NavRow
          title="History by date"
          subtitle="Browse previous days"
          onPress={() => navigation.navigate('History')}
        />

        <Text style={styles.groupLabel}>Display</Text>
        <ToggleRow
          title="Compact mode"
          subtitle="Tighter spacing for timeline entries."
          value={compactMode}
          onValueChange={setCompactMode}
        />
        <NavRow
          title="Show onboarding again"
          subtitle="Replay the welcome timeline intro."
          onPress={showOnboardingAgain}
        />

        <Text style={styles.groupLabel}>Data</Text>
        <NavRow
          title="Reset today"
          subtitle="Remove today’s water entries."
          onPress={confirmResetToday}
          tone="danger"
        />
        <NavRow
          title="Delete all water records"
          subtitle="Keeps goal and settings."
          onPress={confirmDeleteAll}
          tone="danger"
        />
        <NavRow
          title="Reset all local data"
          subtitle="Clears everything on this device."
          onPress={confirmResetAll}
          tone="danger"
        />

        <Text style={styles.groupLabel}>About</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>AquaLine Tracker</Text>
          <Text style={styles.infoVersion}>Version {APP_VERSION}</Text>
          <Text style={styles.infoText}>
            AquaLine Tracker is a calm, offline manual water tracker built
            around a daily timeline. Add drinks by time and see your Morning,
            Afternoon, and Evening intake.
          </Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteHeading}>Manual tracking</Text>
          <Text style={styles.noteText}>
            AquaLine Tracker is a manual water tracker. It does not detect
            drinking automatically and does not connect to Health Connect,
            Google Fit, sensors, or wearable devices.
          </Text>
        </View>

        <View style={styles.noteCard}>
          <Text style={styles.noteHeading}>Privacy</Text>
          <Text style={styles.noteText}>
            AquaLine Tracker stores water entries, goals, timeline history,
            reminders, and settings only on this device. No account, no ads, no
            analytics, no internet connection, no sensors, no Google Fit, no
            Health Connect, and no notification permission.
          </Text>
        </View>

        <Text style={styles.footNote}>
          Not a medical app. It does not provide medical advice or diagnose any
          condition. Works fully in airplane mode.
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
  groupLabel: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoCard: {
    backgroundColor: colors.timelineCard,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  infoTitle: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  infoVersion: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  noteCard: {
    backgroundColor: colors.sandCard,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  noteHeading: {
    fontSize: fontSize.sm,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  noteText: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  footNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 18,
    textAlign: 'center',
  },
});
