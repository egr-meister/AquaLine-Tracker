// Add / Edit Water Entry.
// Fields: date (YYYY-MM-DD), time (HH:mm), amount (ml), label.
// Quick amounts, "Now" time helper, validation, save and delete.

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { PrimaryButton, DangerButton, SecondaryButton } from '../components/Buttons';
import Chip from '../components/Chip';
import { colors, spacing, radius, fontSize } from '../theme';
import { validateEntryForm } from '../utils/validation';
import { getSectionFromTime, SECTION_META } from '../utils/timeline';
import { todayDate, nowTime, isValidTime } from '../utils/datetime';

const QUICK_AMOUNTS = [150, 250, 330, 500];

export default function AddEditEntryScreen({ route, navigation }) {
  const params = route?.params ?? {};
  const mode = params.mode === 'edit' ? 'edit' : 'add';
  const { entries, addEntry, updateEntry, deleteEntry } = useAppData();

  // Find the entry being edited (may be missing — guard for that).
  const editingEntry = useMemo(() => {
    if (mode !== 'edit') return null;
    const id = params.entryId;
    return (entries ?? []).find((e) => e?.id === id) ?? null;
  }, [mode, params.entryId, entries]);

  // Initial field values from params / editing entry / safe defaults.
  const initialDate =
    editingEntry?.date || params.date || todayDate();
  const initialTime =
    editingEntry?.time || (isValidTime(params.presetTime) ? params.presetTime : nowTime());
  const initialAmount =
    editingEntry?.amountMl != null
      ? String(editingEntry.amountMl)
      : params.presetAmountMl != null
      ? String(params.presetAmountMl)
      : '';
  const initialLabel = editingEntry?.label || '';

  // If a preset section was passed (from a section quick-add), seed a sensible time.
  const seededTime =
    mode === 'add' && params.presetSection && SECTION_META[params.presetSection]
      ? SECTION_META[params.presetSection].defaultTime
      : initialTime;

  const [date, setDate] = useState(initialDate);
  const [time, setTime] = useState(seededTime);
  const [amount, setAmount] = useState(initialAmount);
  const [label, setLabel] = useState(initialLabel);
  const [errors, setErrors] = useState({});

  // If we are in edit mode but the entry vanished, show a safe message.
  const missingEntry = mode === 'edit' && !editingEntry;

  const derivedSection = getSectionFromTime(time);

  const handleSave = () => {
    const { valid, errors: formErrors } = validateEntryForm({
      date,
      time,
      amountMl: amount,
    });
    if (!valid) {
      setErrors(formErrors);
      return;
    }
    setErrors({});

    const payload = {
      date: date.trim(),
      time: time.trim(),
      amountMl: Number(amount),
      label: label.trim(),
    };

    if (mode === 'edit' && editingEntry) {
      updateEntry(editingEntry.id, payload);
    } else {
      addEntry(payload);
    }
    navigation.goBack();
  };

  const handleDelete = () => {
    if (!editingEntry) {
      navigation.goBack();
      return;
    }
    Alert.alert(
      'Delete entry?',
      'This will remove this water entry from your timeline.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteEntry(editingEntry.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (missingEntry) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.missingWrap}>
          <Text style={styles.missingTitle}>Entry not found</Text>
          <Text style={styles.missingBody}>
            This water entry no longer exists. It may have been deleted.
          </Text>
          <SecondaryButton title="Go back" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>
            {mode === 'edit' ? 'Edit water entry' : 'Add water by time'}
          </Text>

          {/* Date */}
          <Text style={styles.fieldLabel}>Date</Text>
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, errors.date && styles.inputError]}
            autoCapitalize="none"
            keyboardType="numbers-and-punctuation"
          />
          {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}

          {/* Time */}
          <Text style={styles.fieldLabel}>Time</Text>
          <View style={styles.timeRow}>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="HH:mm"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.timeInput, errors.time && styles.inputError]}
              autoCapitalize="none"
              keyboardType="numbers-and-punctuation"
            />
            <SecondaryButton
              title="Now"
              onPress={() => setTime(nowTime())}
              style={styles.nowBtn}
            />
          </View>
          {errors.time ? <Text style={styles.errorText}>{errors.time}</Text> : null}
          <Text style={styles.sectionHint}>
            Timeline section: <Text style={styles.sectionHintStrong}>{derivedSection}</Text>
          </Text>

          {/* Amount */}
          <Text style={styles.fieldLabel}>Amount (ml)</Text>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder="e.g. 250"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, errors.amountMl && styles.inputError]}
            keyboardType="number-pad"
          />
          {errors.amountMl ? (
            <Text style={styles.errorText}>{errors.amountMl}</Text>
          ) : null}
          <View style={styles.chipRow}>
            {QUICK_AMOUNTS.map((amt) => (
              <Chip
                key={amt}
                label={`${amt} ml`}
                selected={String(amt) === amount}
                onPress={() => setAmount(String(amt))}
              />
            ))}
          </View>

          {/* Label */}
          <Text style={styles.fieldLabel}>Label (optional)</Text>
          <TextInput
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. Water, Tea, After walk"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            maxLength={40}
          />

          <View style={styles.actions}>
            <PrimaryButton title="Save Entry" onPress={handleSave} />
            {mode === 'edit' ? (
              <DangerButton
                title="Delete Entry"
                onPress={handleDelete}
                style={styles.deleteBtn}
              />
            ) : null}
          </View>

          <Text style={styles.footNote}>
            Water entries are added manually. Stored on this device only.
          </Text>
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
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  inputError: {
    borderColor: colors.danger,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeInput: {
    flex: 1,
  },
  nowBtn: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  sectionHint: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  sectionHintStrong: {
    fontWeight: '700',
    color: colors.accent,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: spacing.xl,
  },
  deleteBtn: {
    marginTop: spacing.md,
  },
  footNote: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  missingWrap: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'center',
  },
  missingTitle: {
    fontSize: fontSize.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  missingBody: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
});
