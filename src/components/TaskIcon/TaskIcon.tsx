import { View, type ViewStyle } from 'react-native';

import { getTaskIcon, type TaskIconInput } from '@/lib/taskIconMap';
import { TASK_LUCIDE_ICONS } from '@/lib/taskIconMap';
import { useTheme } from '@/styles/createTheme';

interface TaskIconProps {
  task: TaskIconInput;
  size?: number;
  boxSize?: number;
  style?: ViewStyle;
}

export function TaskIcon({ task, size = 16, boxSize = 30, style }: TaskIconProps) {
  const theme = useTheme();
  const icon = getTaskIcon(task);
  const LucideIcon = TASK_LUCIDE_ICONS[icon.iconKey];

  return (
    <View
      style={[
        {
          width: boxSize,
          height: boxSize,
          borderRadius: theme.radii.md,
          backgroundColor: icon.backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        },
        style,
      ]}
    >
      <LucideIcon color={icon.iconColor} size={size} strokeWidth={2} />
    </View>
  );
}
