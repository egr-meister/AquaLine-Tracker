// Weekly Chart — seven simple vertical bars built from plain React Native views.
// No chart library. Timeline-inspired day columns.

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { colors, spacing, radius, fontSize } from '../theme';
import { computeWeekly } from '../utils/weekly';
import { formatLitres, formatMl } from '../utils/timeline';
import { todayDate } from '../utils/datetime';

const CHART_HEIGHT = 160;

export default function WeeklyChartScreen() {
  const { entries, dailyGoalMl } = useAppData();

  const week = useMemo(
    () => computeWeekly(entries, todayDate(), dailyGoalMl),
    [entries, dailyGoalMl]
  );

  // Scale bars to the greater of the max day and the goal so the goal marker fits.
  const scaleMax = Math.max(week.maxMl, week.goal, 1);
  const goalRatio = Math.min(week.goal / scaleMax, 1);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Summary card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Last 7 days</Text>
          <View style={styles.statGrid}>
            <Stat label="This week" value={formatLitres(week.weeklyTotalMl)} />
            <Stat label="Daily average" value={formatLitres(week.dailyAverageMl)} />
            <Stat label="Best day" value={week.bestDayName} />
            <Stat label="Goal days" value={`${week.goalDays} of 7`} />
          </View>
        </View>

        {/* Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartArea}>
            {/* Goal marker line */}
            <View
              style={[
                styles.goalLine,
                { bottom: 24 + goalRatio * CHART_HEIGHT },
              ]}
            >
              <Text style={styles.goalLineText}>Goal</Text>
            </View>

            <View style={styles.bars}>
              {week.days.map((day) => {
                const ratio = scaleMax > 0 ? day.totalMl / scaleMax : 0;
                const barHeight = Math.max(4, ratio * CHART_HEIGHT);
                return (
                  <View key={day.date} style={styles.barColumn}>
                    <Text style={styles.barValue}>
                      {day.totalMl > 0 ? Math.round(day.totalMl / 100) / 10 : 0}
                    </Text>
                    <View style={[styles.barTrack, { height: CHART_HEIGHT }]}>
                      <View
                        style={[
                          styles.bar,
                          { height: barHeight },
                          day.goalReached && styles.barReached,
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{day.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
          <Text style={styles.chartCaption}>Litres per day (L)</Text>
        </View>

        {/* Day breakdown list */}
        <View style={styles.listCard}>
          {week.days
            .slice()
            .reverse()
            .map((day) => (
              <View key={day.date} style={styles.listRow}>
                <Text style={styles.listDay}>{day.fullDay}</Text>
                <Text style={styles.listDate}>{day.date}</Text>
                <Text
                  style={[
                    styles.listValue,
                    day.goalReached && styles.listValueReached,
                  ]}
                >
                  {formatMl(day.totalMl)}
                </Text>
              </View>
            ))}
        </View>

        <Text style={styles.footNote}>
          Calculated from your local entries. Missing days count as 0 ml.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  summaryTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  stat: {
    width: '50%',
    marginBottom: spacing.md,
  },
  statValue: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.markerDeep,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 1,
  },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  chartArea: {
    position: 'relative',
  },
  goalLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.line,
    zIndex: 2,
  },
  goalLineText: {
    position: 'absolute',
    right: 0,
    top: -14,
    fontSize: fontSize.xs,
    color: colors.line,
    fontWeight: '700',
  },
  bars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barValue: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    height: 14,
  },
  barTrack: {
    width: 18,
    justifyContent: 'flex-end',
    backgroundColor: colors.progressTrack,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  bar: {
    width: 18,
    backgroundColor: colors.marker,
    borderRadius: radius.sm,
  },
  barReached: {
    backgroundColor: colors.goalReached,
  },
  barLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  chartCaption: {
    textAlign: 'center',
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  listDay: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textPrimary,
    width: 92,
  },
  listDate: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    flex: 1,
  },
  listValue: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  listValueReached: {
    color: colors.goalReached,
  },
  footNote: {
    textAlign: 'center',
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: spacing.lg,
  },
});
