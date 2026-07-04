// Small pill-style chip used for quick amounts, shortcuts and time chips.

import React from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';

import { colors, radius, spacing, fontSize } from '../theme';

export default function Chip({ label, onPress, selected, tone }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        tone === 'accent' && styles.chipAccent,
        selected && styles.chipSelected,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
    >
      <Text
        style={[
          styles.text,
          tone === 'accent' && styles.textAccent,
          selected && styles.textSelected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipAccent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentSoft,
  },
  chipSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  text: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  textAccent: {
    color: colors.accent,
  },
  textSelected: {
    color: colors.white,
  },
  pressed: {
    opacity: 0.7,
  },
});
