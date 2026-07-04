// A calm in-app reminder note that appears on the timeline.
// This is NOT a system notification. It only shows while the app is open.

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, radius, spacing, fontSize } from '../theme';

export default function ReminderCard({ text }) {
  return (
    <View style={styles.card}>
      <View style={styles.dot} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.sandCard,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.line,
    marginTop: 5,
    marginRight: spacing.sm,
  },
  text: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    lineHeight: 19,
  },
});
