import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import { DetailCard } from '@/components/TaskDetail/EditableInfoRow';
import { formatActivityTimestamp } from '@/lib/taskDetailPresentation';
import { useTheme } from '@/styles/createTheme';
import type { Task } from '@/types/entities';

interface ActivitySectionProps {
  task: Task;
}

export function ActivitySection({ task }: ActivitySectionProps) {
  const theme = useTheme();

  return (
    <DetailCard>
      <View style={{ flexDirection: 'row', gap: theme.spacing.md, padding: theme.spacing.lg }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.backgroundSecondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.textMuted} name="time-outline" size={18} />
        </View>
        <View style={{ flex: 1, gap: theme.spacing.sm }}>
          <ActivityLine label="Created" value={formatActivityTimestamp(task.created_at)} />
          <ActivityLine label="Updated" value={formatActivityTimestamp(task.updated_at)} />
          {task.completed_at ? (
            <ActivityLine label="Completed" value={formatActivityTimestamp(task.completed_at)} />
          ) : null}
        </View>
      </View>
    </DetailCard>
  );
}

function ActivityLine({ label, value }: { label: string; value: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.textMuted }}>{label}</Text>
      <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textPrimary }}>{value}</Text>
    </View>
  );
}
