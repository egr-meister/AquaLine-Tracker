// Thin horizontal daily-goal progress strip (NOT a circular ring).

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { colors, radius, spacing, fontSize } from '../theme';
import { formatMl } from '../utils/timeline';

export default function ProgressStrip({ totalMl, goalMl }) {
  const total = Math.max(0, Number(totalMl) || 0);
  const goal = Math.max(1, Number(goalMl) || 2000);
  const ratio = Math.min(total / goal, 1);
  const percent = Math.round((total / goal) * 100);
  const reached = total >= goal;
  const remaining = Math.max(0, goal - total);

  let caption;
  if (total <= 0) {
    caption = 'No water added today';
  } else if (reached) {
    caption = 'Goal reached';
  } else {
    caption = `${formatMl(remaining)} left`;
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.total}>
          {formatMl(total)} <Text style={styles.of}>of {formatMl(goal)}</Text>
        </Text>
        <Text style={[styles.percent, reached && styles.percentReached]}>
          {percent}%
        </Text>
      </View>

      <View style={styles.track} accessibilityRole="progressbar">
        <View
          style={[
            styles.fill,
            { width: `${Math.max(2, ratio * 100)}%` },
            reached && styles.fillReached,
          ]}
        />
      </View>

      <Text style={styles.caption}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  total: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  of: {
    fontSize: fontSize.md,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  percent: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.markerDeep,
  },
  percentReached: {
    color: colors.goalReached,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.progressTrack,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.progressFill,
  },
  fillReached: {
    backgroundColor: colors.goalReached,
  },
  caption: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
