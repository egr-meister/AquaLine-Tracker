// A single timeline block: Morning / Afternoon / Evening.
// Renders a muted teal vertical line with soft sky-blue water markers,
// each entry as a marker row with time, amount, label and an edit action.

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';

import { colors, radius, spacing, fontSize } from '../theme';
import { SECTION_META } from '../utils/timeline';
import { formatMl } from '../utils/timeline';

function EntryRow({ entry, onEditEntry, compact }) {
  const time = entry?.time ?? '--:--';
  const amount = formatMl(entry?.amountMl ?? 0);
  const label = typeof entry?.label === 'string' ? entry.label.trim() : '';

  return (
    <View style={styles.entryRow}>
      {/* Marker on the vertical line */}
      <View style={styles.markerColumn}>
        <View style={styles.markerOuter}>
          <View style={styles.markerInner} />
        </View>
      </View>

      <Pressable
        onPress={onEditEntry ? () => onEditEntry(entry) : undefined}
        style={({ pressed }) => [
          styles.entryBody,
          compact && styles.entryBodyCompact,
          pressed && onEditEntry && styles.entryPressed,
        ]}
        accessibilityRole="button"
      >
        <View style={styles.entryTopRow}>
          <Text style={styles.entryTime}>{time}</Text>
          <Text style={styles.entryAmount}>{amount}</Text>
        </View>
        {label.length > 0 ? (
          <Text style={styles.entryLabel} numberOfLines={1}>
            {label}
          </Text>
        ) : null}
        {onEditEntry ? <Text style={styles.editHint}>Tap to edit</Text> : null}
      </Pressable>
    </View>
  );
}

export default function TimelineSection({
  section,
  entries,
  totalMl,
  onEditEntry,
  onQuickAdd,
  compact,
}) {
  const meta = SECTION_META[section] || { label: section, range: '' };
  const list = Array.isArray(entries) ? entries : [];
  const emptyText = `No ${String(section).toLowerCase()} entries yet.`;

  return (
    <View style={styles.section}>
      {/* Section header with the timeline node */}
      <View style={styles.headerRow}>
        <View style={styles.nodeColumn}>
          <View style={styles.sectionNode} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.sectionTitle}>{meta.label}</Text>
          <Text style={styles.sectionRange}>{meta.range}</Text>
        </View>
        <Text style={styles.sectionTotal}>{formatMl(totalMl)}</Text>
      </View>

      {/* The vertical line + entries */}
      <View style={styles.body}>
        <View style={styles.lineColumn}>
          <View style={styles.line} />
        </View>

        <View style={styles.entriesColumn}>
          {list.length === 0 ? (
            <Text style={styles.emptyText}>{emptyText}</Text>
          ) : (
            list.map((entry) => (
              <EntryRow
                key={entry?.id ?? Math.random().toString(36)}
                entry={entry}
                onEditEntry={onEditEntry}
                compact={compact}
              />
            ))
          )}

          {onQuickAdd ? (
            <Pressable
              onPress={() => onQuickAdd(section)}
              style={({ pressed }) => [styles.quickAdd, pressed && styles.entryPressed]}
              accessibilityRole="button"
            >
              <Text style={styles.quickAddText}>+ Add to {meta.label}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  nodeColumn: {
    width: 28,
    alignItems: 'center',
  },
  sectionNode: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.line,
  },
  headerText: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionRange: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  sectionTotal: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.accent,
  },
  body: {
    flexDirection: 'row',
  },
  lineColumn: {
    width: 28,
    alignItems: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.lineSoft,
    minHeight: 24,
  },
  entriesColumn: {
    flex: 1,
    paddingBottom: spacing.sm,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontStyle: 'italic',
    paddingVertical: spacing.sm,
  },
  entryRow: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  markerColumn: {
    width: 28,
    alignItems: 'center',
    // pull the marker onto the vertical line to the left
    marginLeft: -28,
  },
  markerOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.timelineCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  markerInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.marker,
  },
  entryBody: {
    flex: 1,
    backgroundColor: colors.timelineCard,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  entryBodyCompact: {
    paddingVertical: spacing.xs,
  },
  entryPressed: {
    opacity: 0.7,
  },
  entryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryTime: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  entryAmount: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.markerDeep,
  },
  entryLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  editHint: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  quickAdd: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.lineSoft,
    borderStyle: 'dashed',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  quickAddText: {
    fontSize: fontSize.sm,
    color: colors.accent,
    fontWeight: '600',
  },
});
