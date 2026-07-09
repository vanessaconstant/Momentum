import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { DetailCard } from '@/components/TaskDetail/EditableInfoRow';
import { useTheme } from '@/styles/createTheme';
import type { SubtaskItem } from '@/types/taskDetail';

interface SubtaskSectionProps {
  subtasks: SubtaskItem[];
  onChange: (subtasks: SubtaskItem[]) => void;
}

export function SubtaskSection({ subtasks, onChange }: SubtaskSectionProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(true);
  const [draft, setDraft] = useState('');
  const completed = subtasks.filter((item) => item.completed).length;

  const toggleSubtask = (id: string) => {
    onChange(
      subtasks.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item)),
    );
  };

  const removeSubtask = (id: string) => {
    onChange(subtasks.filter((item) => item.id !== id));
  };

  const addSubtask = () => {
    const title = draft.trim();
    if (!title) return;
    onChange([
      ...subtasks,
      { id: `subtask-${Date.now()}`, title, completed: false },
    ]);
    setDraft('');
  };

  if (subtasks.length === 0 && !draft) {
    return (
      <DetailCard>
        <Pressable
          onPress={() => setExpanded(true)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.lg,
          }}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.accentSky,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons color={theme.colors.categoryEventText} name="list-outline" size={18} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
              Subtasks
            </Text>
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>Add subtasks</Text>
          </View>
          <Ionicons color={theme.colors.textMuted} name="add" size={20} />
        </Pressable>
        <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.lg, gap: theme.spacing.sm }}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Add a subtask"
            placeholderTextColor={theme.colors.textMuted}
            onSubmitEditing={addSubtask}
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.backgroundSecondary,
              color: theme.colors.textPrimary,
              ...theme.typography.body,
            }}
          />
        </View>
      </DetailCard>
    );
  }

  return (
    <DetailCard>
      <Pressable
        onPress={() => setExpanded((value) => !value)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          padding: theme.spacing.lg,
        }}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.accentSky,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.categoryEventText} name="list-outline" size={18} />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ ...theme.typography.body, fontWeight: theme.fontWeight.semibold, color: theme.colors.textPrimary }}>
            Subtasks
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
            {completed} of {subtasks.length} completed
          </Text>
          <View
            style={{
              height: 4,
              borderRadius: 2,
              backgroundColor: theme.colors.progressTrack,
              marginTop: 4,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: subtasks.length > 0 ? `${(completed / subtasks.length) * 100}%` : '0%',
                height: '100%',
                backgroundColor: theme.colors.progressFill,
              }}
            />
          </View>
        </View>
        <Ionicons color={theme.colors.textMuted} name={expanded ? 'chevron-up' : 'chevron-down'} size={18} />
      </Pressable>

      {expanded ? (
        <View style={{ paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.lg, gap: theme.spacing.sm }}>
          {subtasks.map((item) => (
            <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
              <Pressable onPress={() => toggleSubtask(item.id)} hitSlop={8}>
                <Ionicons
                  color={item.completed ? theme.colors.primary : theme.colors.textMuted}
                  name={item.completed ? 'checkmark-circle' : 'ellipse-outline'}
                  size={20}
                />
              </Pressable>
              <Text
                style={{
                  flex: 1,
                  ...theme.typography.body,
                  color: item.completed ? theme.colors.textMuted : theme.colors.textPrimary,
                  textDecorationLine: item.completed ? 'line-through' : 'none',
                }}
              >
                {item.title}
              </Text>
              <Pressable onPress={() => removeSubtask(item.id)} hitSlop={8}>
                <Ionicons color={theme.colors.textMuted} name="close" size={16} />
              </Pressable>
            </View>
          ))}
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Add a subtask"
            placeholderTextColor={theme.colors.textMuted}
            onSubmitEditing={addSubtask}
            returnKeyType="done"
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.backgroundSecondary,
              color: theme.colors.textPrimary,
              ...theme.typography.body,
            }}
          />
        </View>
      ) : null}
    </DetailCard>
  );
}
