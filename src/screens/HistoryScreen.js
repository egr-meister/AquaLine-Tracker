// History by date — daily summaries in reverse chronological order.

import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { colors, spacing, radius, fontSize } from '../theme';
import {
  entriesForDate,
  sectionTotals,
  dailyTotal,
  formatMl,
} from '../utils/timeline';
import { friendlyDate, isValidDate } from '../utils/datetime';

// Build a sorted (newest-first) list of unique dates that have entries.
function buildHistory(entries, goal) {
  const list = Array.isArray(entries) ? entries : [];
  const dates = Array.from(
    new Set(list.filter((e) => e && isValidDate(e.date)).map((e) => e.date))
  );
  dates.sort((a, b) => (a < b ? 1 : a > b ? -1 : 0)); // newest first

  return dates.map((date) => {
    const dayEntries = entriesForDate(entries, date);
    const totals = sectionTotals(dayEntries);
    const total = dailyTotal(entries, date);
    return {
      date,
      total,
      goalReached: total >= goal,
      totals,
      count: dayEntries.length,
    };
  });
}

function HistoryCard({ item, onOpen }) {
  return (
    <Pressable
      onPress={onOpen}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      accessibilityRole="button"
    >
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.cardDate}>{friendlyDate(item.date)}</Text>
          <Text style={styles.cardDateSub}>{item.date}</Text>
        </View>
        <View style={styles.cardTotals}>
          <Text style={styles.cardTotal}>{formatMl(item.total)}</Text>
          <View
            style={[
              styles.badge,
              item.goalReached ? styles.badgeReached : styles.badgeOpen,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                item.goalReached ? styles.badgeTextReached : styles.badgeTextOpen,
              ]}
            >
              {item.goalReached ? 'Goal reached' : 'Below goal'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.sectionRow}>
        <SectionPill label="M" value={item.totals.Morning} />
        <SectionPill label="A" value={item.totals.Afternoon} />
        <SectionPill label="E" value={item.totals.Evening} />
        <Text style={styles.count}>
          {item.count} {item.count === 1 ? 'entry' : 'entries'}
        </Text>
      </View>

      <Text style={styles.open}>Open day ›</Text>
    </Pressable>
  );
}

function SectionPill({ label, value }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillLabel}>{label}</Text>
      <Text style={styles.pillValue}>{formatMl(value)}</Text>
    </View>
  );
}

export default function HistoryScreen({ navigation }) {
  const { entries, dailyGoalMl } = useAppData();
  const goal = Math.max(1, Number(dailyGoalMl) || 2000);

  const history = useMemo(() => buildHistory(entries, goal), [entries, goal]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {history.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No timeline history yet.</Text>
            <Text style={styles.emptyBody}>
              Add water entries to build your daily history.
            </Text>
          </View>
        ) : (
          history.map((item) => (
            <HistoryCard
              key={item.date}
              item={item}
              onOpen={() =>
                navigation.navigate('DayDetail', { date: item.date })
              }
            />
          ))
        )}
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardDate: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  cardDateSub: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  cardTotals: {
    alignItems: 'flex-end',
  },
  cardTotal: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.markerDeep,
  },
  badge: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  badgeReached: { backgroundColor: colors.accentSoft },
  badgeOpen: { backgroundColor: colors.progressTrack },
  badgeText: { fontSize: fontSize.xs, fontWeight: '700' },
  badgeTextReached: { color: colors.goalReached },
  badgeTextOpen: { color: colors.textSecondary },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.timelineCard,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    marginRight: spacing.sm,
  },
  pillLabel: {
    fontSize: fontSize.xs,
    fontWeight: '800',
    color: colors.accent,
    marginRight: spacing.xs,
  },
  pillValue: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  count: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginLeft: 'auto',
  },
  open: {
    marginTop: spacing.md,
    fontSize: fontSize.sm,
    color: colors.accent,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: colors.timelineCard,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyBody: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  pressed: { opacity: 0.75 },
});
