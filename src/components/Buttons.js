// Reusable button components with a calm, non-competitive style.

import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';

import { colors, radius, spacing, fontSize } from '../theme';

export function PrimaryButton({ title, onPress, disabled, style }) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.primary,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
    >
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ title, onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.secondary, pressed && styles.pressed, style]}
      accessibilityRole="button"
    >
      <Text style={styles.secondaryText}>{title}</Text>
    </Pressable>
  );
}

export function DangerButton({ title, onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.danger, pressed && styles.pressed, style]}
      accessibilityRole="button"
    >
      <Text style={styles.dangerText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  secondary: {
    backgroundColor: colors.accentSoft,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: colors.accent,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerText: {
    color: colors.danger,
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    backgroundColor: colors.progressTrack,
  },
});
