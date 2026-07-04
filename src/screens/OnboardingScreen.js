// Welcome / Onboarding — shown on first launch only.

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { PrimaryButton, SecondaryButton } from '../components/Buttons';
import { colors, spacing, radius, fontSize } from '../theme';

// A small static three-dot vertical timeline illustration (no image assets).
function TimelineMark() {
  return (
    <View style={styles.mark}>
      <View style={styles.markLine} />
      {['Morning', 'Afternoon', 'Evening'].map((label, i) => (
        <View key={label} style={[styles.markRow, i === 0 && { marginTop: 0 }]}>
          <View style={styles.markDot} />
          <Text style={styles.markLabel}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

export default function OnboardingScreen({ navigation }) {
  const { setOnboardingCompleted } = useAppData();

  const finish = () => {
    setOnboardingCompleted(true);
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>AquaLine Tracker</Text>
        <Text style={styles.title}>Track water along your day.</Text>

        <TimelineMark />

        <Text style={styles.body}>
          Add drinks by time and see your Morning, Afternoon, and Evening
          timeline. AquaLine keeps your day chronological and calm.
        </Text>

        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            AquaLine Tracker is a manual water tracker. It does not detect
            drinking automatically and does not connect to Health Connect,
            Google Fit, sensors, or wearable devices.
          </Text>
        </View>

        <Text style={styles.body}>
          No sensors. No Health Connect. No account. Works offline. Everything
          you add is stored only on this device.
        </Text>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Start Timeline" onPress={finish} />
        <SecondaryButton title="Skip" onPress={finish} style={styles.skip} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.lg,
  },
  brand: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.accent,
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.xl,
  },
  mark: {
    backgroundColor: colors.timelineCard,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  markLine: {
    position: 'absolute',
    left: spacing.xl + 6,
    top: spacing.xl + 8,
    bottom: spacing.xl + 8,
    width: 2,
    backgroundColor: colors.line,
  },
  markRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  markDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.markerDeep,
    marginRight: spacing.md,
  },
  markLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  body: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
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
  footer: {
    padding: spacing.xl,
    paddingTop: spacing.md,
  },
  skip: {
    marginTop: spacing.sm,
  },
});
