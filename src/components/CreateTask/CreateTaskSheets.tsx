import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { CalendarMonthPicker } from '@/components/CreateTask/CalendarMonthPicker';
import {
  DURATION_OPTIONS,
  dateFromTimeValue,
  formatDateLabel,
  formatDurationLabel,
  getQuickDateOptions,
  isPresetDuration,
  isQuickDateValue,
  LOCATION_OPTIONS,
  parseCustomDurationMinutes,
  REMINDER_OPTIONS,
  TAG_OPTIONS,
  timeValueFromDate,
} from '@/lib/createTaskOptions';
import { useTheme } from '@/styles/createTheme';
import type { ReminderOption } from '@/types/createTask';
import type { Project } from '@/types/entities';

interface SheetShellProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function SheetShell({ visible, title, onClose, children }: SheetShellProps) {
  const theme = useTheme();

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: theme.colors.overlay, justifyContent: 'flex-end' }} onPress={onClose}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={{
            maxHeight: '80%',
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radii['2xl'],
            borderTopRightRadius: theme.radii['2xl'],
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            borderTopWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary }}>{title}</Text>
          <ScrollView showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function OptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.sm,
        borderRadius: theme.radii.lg,
        backgroundColor: selected ? theme.colors.primaryMuted : theme.colors.transparent,
      }}
    >
      <Text style={{ ...theme.typography.body, color: theme.colors.textPrimary }}>{label}</Text>
      {selected ? <Ionicons color={theme.colors.primary} name="checkmark" size={18} /> : null}
    </Pressable>
  );
}

function DoneButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        marginTop: theme.spacing.md,
        alignItems: 'center',
        paddingVertical: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.primary,
      }}
    >
      <Text style={{ ...theme.typography.buttonSmall, color: theme.colors.textOnPrimary }}>Done</Text>
    </Pressable>
  );
}

export function DatePickerSheet({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: string | null;
  onSelect: (dateKey: string | null) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const quickDates = getQuickDateOptions();
  const [showCalendar, setShowCalendar] = useState(false);
  const customDateSelected = Boolean(value) && !isQuickDateValue(value);
  const customDateLabel = customDateSelected ? formatDateLabel(value) : null;

  useEffect(() => {
    if (!visible) setShowCalendar(false);
  }, [visible]);

  return (
    <SheetShell visible={visible} title="Date" onClose={onClose}>
      {quickDates.map((option) => (
        <OptionRow
          key={option.value}
          label={option.label}
          selected={value === option.value}
          onPress={() => {
            onSelect(option.value);
            onClose();
          }}
        />
      ))}

      <OptionRow
        label={customDateLabel ? `Custom date · ${customDateLabel}` : 'Custom date'}
        selected={showCalendar || customDateSelected}
        onPress={() => setShowCalendar((current) => !current)}
      />

      {showCalendar ? (
        <View
          style={{
            marginTop: theme.spacing.sm,
            padding: theme.spacing.md,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <CalendarMonthPicker
            selectedDateKey={value}
            onSelectDate={(dateKey) => {
              onSelect(dateKey);
              onClose();
            }}
          />
        </View>
      ) : null}

      <OptionRow
        label="No date"
        selected={!value}
        onPress={() => {
          onSelect(null);
          onClose();
        }}
      />
    </SheetShell>
  );
}

export function TimePickerSheet({
  visible,
  value,
  hasDate,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: string | null;
  hasDate: boolean;
  onSelect: (time: string | null) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const [draftTime, setDraftTime] = useState(() => dateFromTimeValue(value));

  useEffect(() => {
    if (visible) setDraftTime(dateFromTimeValue(value));
  }, [visible, value]);

  if (!hasDate) return null;

  const handlePickerChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (selectedDate) setDraftTime(selectedDate);
  };

  const handleConfirm = () => {
    onSelect(timeValueFromDate(draftTime));
    onClose();
  };

  return (
    <SheetShell visible={visible} title="Time" onClose={onClose}>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted, marginBottom: theme.spacing.sm }}>
        Pick any time — like 3:56 AM or 7:14 PM.
      </Text>

      <View
        style={{
          borderRadius: theme.radii.xl,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          overflow: 'hidden',
        }}
      >
        <DateTimePicker
          value={draftTime}
          mode="time"
          display="spinner"
          onChange={handlePickerChange}
          themeVariant="dark"
          style={{ height: Platform.OS === 'ios' ? 180 : 160 }}
        />
      </View>

      <DoneButton onPress={handleConfirm} />

      <OptionRow
        label="No specific time"
        selected={!value}
        onPress={() => {
          onSelect(null);
          onClose();
        }}
      />
    </SheetShell>
  );
}

export function DurationPickerSheet({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: number | null;
  onSelect: (minutes: number | null) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const [showCustom, setShowCustom] = useState(false);
  const [hoursInput, setHoursInput] = useState('0');
  const [minutesInput, setMinutesInput] = useState('30');
  const customDurationSelected = Boolean(value) && !isPresetDuration(value);
  const customDurationLabel = customDurationSelected ? formatDurationLabel(value) : null;

  useEffect(() => {
    if (!visible) {
      setShowCustom(false);
      return;
    }
    if (value && !isPresetDuration(value)) {
      setHoursInput(String(Math.floor(value / 60)));
      setMinutesInput(String(value % 60));
    }
  }, [visible, value]);

  const handleCustomConfirm = () => {
    const total = parseCustomDurationMinutes(hoursInput, minutesInput);
    if (!total) return;
    onSelect(total);
    onClose();
  };

  return (
    <SheetShell visible={visible} title="Estimated Duration" onClose={onClose}>
      {DURATION_OPTIONS.map((option) => (
        <OptionRow
          key={option.label}
          label={option.label}
          selected={value === option.minutes}
          onPress={() => {
            onSelect(option.minutes);
            onClose();
          }}
        />
      ))}

      <OptionRow
        label={customDurationLabel ? `Custom · ${customDurationLabel}` : 'Custom'}
        selected={showCustom || customDurationSelected}
        onPress={() => setShowCustom((current) => !current)}
      />

      {showCustom ? (
        <View
          style={{
            marginTop: theme.spacing.sm,
            padding: theme.spacing.md,
            borderRadius: theme.radii.xl,
            backgroundColor: theme.colors.surface,
            borderWidth: 1,
            borderColor: theme.colors.border,
            gap: theme.spacing.md,
          }}
        >
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
            Set any duration — for example 1 hour 15 minutes.
          </Text>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
            <View style={{ flex: 1, gap: theme.spacing.xs }}>
              <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textSecondary }}>Hours</Text>
              <TextInput
                keyboardType="number-pad"
                value={hoursInput}
                onChangeText={setHoursInput}
                placeholder="0"
                placeholderTextColor={theme.colors.textMuted}
                style={{
                  padding: theme.spacing.md,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  color: theme.colors.textPrimary,
                  ...theme.typography.body,
                  textAlign: 'center',
                }}
              />
            </View>
            <View style={{ flex: 1, gap: theme.spacing.xs }}>
              <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textSecondary }}>Minutes</Text>
              <TextInput
                keyboardType="number-pad"
                value={minutesInput}
                onChangeText={setMinutesInput}
                placeholder="30"
                placeholderTextColor={theme.colors.textMuted}
                style={{
                  padding: theme.spacing.md,
                  borderRadius: theme.radii.lg,
                  backgroundColor: theme.colors.backgroundSecondary,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  color: theme.colors.textPrimary,
                  ...theme.typography.body,
                  textAlign: 'center',
                }}
              />
            </View>
          </View>
          <DoneButton onPress={handleCustomConfirm} />
        </View>
      ) : null}

      <OptionRow
        label="No duration"
        selected={!value}
        onPress={() => {
          onSelect(null);
          onClose();
        }}
      />
    </SheetShell>
  );
}

export function LocationPickerSheet({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: string | null;
  onSelect: (location: string | null) => void;
  onClose: () => void;
}) {
  return (
    <SheetShell visible={visible} title="Location" onClose={onClose}>
      {LOCATION_OPTIONS.filter((option) => option !== 'Custom').map((option) => (
        <OptionRow
          key={option}
          label={option}
          selected={value === option}
          onPress={() => {
            onSelect(option);
            onClose();
          }}
        />
      ))}
      <OptionRow
        label="No location"
        selected={!value}
        onPress={() => {
          onSelect(null);
          onClose();
        }}
      />
    </SheetShell>
  );
}

export function TagsPickerSheet({
  visible,
  value,
  onChange,
  onClose,
}: {
  visible: boolean;
  value: string[];
  onChange: (tags: string[]) => void;
  onClose: () => void;
}) {
  const toggleTag = (tag: string) => {
    if (value.includes(tag)) {
      onChange(value.filter((entry) => entry !== tag));
      return;
    }
    onChange([...value, tag]);
  };

  return (
    <SheetShell visible={visible} title="Tags" onClose={onClose}>
      {TAG_OPTIONS.map((tag) => (
        <OptionRow key={tag} label={tag} selected={value.includes(tag)} onPress={() => toggleTag(tag)} />
      ))}
      <DoneButton onPress={onClose} />
    </SheetShell>
  );
}

export function NotesSheet({
  visible,
  value,
  onChange,
  onClose,
}: {
  visible: boolean;
  value: string;
  onChange: (notes: string) => void;
  onClose: () => void;
}) {
  const theme = useTheme();

  return (
    <SheetShell visible={visible} title="Notes" onClose={onClose}>
      <TextInput
        multiline
        placeholder="Add any extra details..."
        placeholderTextColor={theme.colors.textMuted}
        value={value}
        onChangeText={onChange}
        style={{
          minHeight: 140,
          padding: theme.spacing.md,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          color: theme.colors.textPrimary,
          ...theme.typography.body,
          textAlignVertical: 'top',
        }}
      />
      <DoneButton onPress={onClose} />
    </SheetShell>
  );
}

export function ProjectPickerSheet({
  visible,
  projects,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  projects: Project[];
  value: string | null;
  onSelect: (projectId: string | null) => void;
  onClose: () => void;
}) {
  const theme = useTheme();

  return (
    <SheetShell visible={visible} title="Select Project" onClose={onClose}>
      {projects.length === 0 ? (
        <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
          No projects yet. Create a project first.
        </Text>
      ) : (
        projects.map((project) => (
          <OptionRow
            key={project.id}
            label={project.title}
            selected={value === project.id}
            onPress={() => {
              onSelect(project.id);
              onClose();
            }}
          />
        ))
      )}
      <OptionRow
        label="No project"
        selected={!value}
        onPress={() => {
          onSelect(null);
          onClose();
        }}
      />
    </SheetShell>
  );
}

export function ReminderPickerSheet({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: ReminderOption | null;
  onSelect: (option: ReminderOption) => void;
  onClose: () => void;
}) {
  return (
    <SheetShell visible={visible} title="Reminder" onClose={onClose}>
      {REMINDER_OPTIONS.map((option) => (
        <OptionRow
          key={option.value}
          label={option.label}
          selected={value === option.value}
          onPress={() => {
            onSelect(option.value);
            onClose();
          }}
        />
      ))}
    </SheetShell>
  );
}
