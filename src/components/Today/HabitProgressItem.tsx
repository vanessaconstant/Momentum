import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/styles/createTheme';
import type { TodayHabitStripItem } from '@/types/today';

interface HabitProgressItemProps {
  habit: TodayHabitStripItem;
  onPress?: () => void;
}

export function HabitProgressItem({ habit, onPress }: HabitProgressItemProps) {
  const theme = useTheme();
  const size = 72;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, habit.progress));
  const strokeDashoffset = circumference * (1 - progress);
  const ringColor = habit.completedToday ? theme.colors.success : habit.iconColor;

  return (
    <Pressable onPress={onPress} style={{ width: 88, alignItems: 'center', gap: theme.spacing.sm }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            r={radius}
            stroke={theme.colors.border}
            strokeWidth={strokeWidth}
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            origin={`${size / 2}, ${size / 2}`}
            r={radius}
            rotation="-90"
            stroke={ringColor}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            strokeWidth={strokeWidth}
          />
        </Svg>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: theme.colors.backgroundSecondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={habit.iconColor} name={habit.icon as keyof typeof Ionicons.glyphMap} size={20} />
        </View>
      </View>
      <Text
        numberOfLines={2}
        style={{
          ...theme.typography.caption,
          fontSize: 11,
          textTransform: 'none',
          color: theme.colors.textPrimary,
          textAlign: 'center',
        }}
      >
        {habit.title}
      </Text>
      <Text
        style={{
          ...theme.typography.caption,
          fontSize: 10,
          textTransform: 'none',
          color: habit.completedToday ? theme.colors.success : theme.colors.textMuted,
          textAlign: 'center',
        }}
      >
        {habit.completionLabel}
      </Text>
    </Pressable>
  );
}
