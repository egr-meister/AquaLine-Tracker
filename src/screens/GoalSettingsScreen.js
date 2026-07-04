// Goal Settings — edit the daily water goal.

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { PrimaryButton, SecondaryButton } from '../components/Buttons';
import Chip from '../components/Chip';
import { colors, spacing, radius, fontSize } from '../theme';
import { validateGoal } from '../utils/validation';

const PRESETS = [1500, 2000, 2500, 3000];

export default function GoalSettingsScreen({ navigation }) {
  const { dailyGoalMl, setDailyGoal, resetGoalToDefault } = useAppData();
  const [goal, setGoal] = useState(String(dailyGoalMl));
  const [error, setError] = useState(null);

  const handleSave = () => {
    const err = validateGoal(goal);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setDailyGoal(Number(goal));
    navigation.goBack();
  };

  const handleResetDefault = () => {
    resetGoalToDefault();
    setGoal('2000');
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Daily water goal</Text>
          <Text style={styles.body}>
            Set the amount you aim to drink each day. Progress is shown as a
            thin strip above your timeline.
          </Text>

          <Text style={styles.fieldLabel}>Goal (ml)</Text>
          <TextInput
            value={goal}
            onChangeText={setGoal}
            placeholder="2000"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, error && styles.inputError]}
            keyboardType="number-pad"
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.chipRow}>
            {PRESETS.map((p) => (
              <Chip
                key={p}
                label={`${p} ml`}
                selected={String(p) === goal}
                onPress={() => setGoal(String(p))}
              />
            ))}
          </View>

          <View style={styles.actions}>
            <PrimaryButton title="Save Goal" onPress={handleSave} />
            <SecondaryButton
              title="Reset to default (2000 ml)"
              onPress={handleResetDefault}
              style={styles.resetBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heading: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  body: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.lg,
    color: colors.textPrimary,
    fontWeight: '700',
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
  },
  actions: {
    marginTop: spacing.xl,
  },
  resetBtn: {
    marginTop: spacing.md,
  },
});
