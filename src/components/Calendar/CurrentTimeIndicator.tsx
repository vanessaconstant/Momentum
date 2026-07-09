import { Text, View } from 'react-native';

import { CALENDAR_HOUR_HEIGHT } from '@/lib/calendarLayout';
import { useTheme } from '@/styles/createTheme';

interface CurrentTimeIndicatorProps {
  top: number;
  timeLabel: string;
  compact?: boolean;
}

export function CurrentTimeIndicator({ top, timeLabel, compact = false }: CurrentTimeIndicatorProps) {
  const theme = useTheme();

  if (top < 0) return null;

  if (compact) {
    return (
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top,
          height: 2,
          backgroundColor: theme.colors.primary,
          zIndex: 10,
        }}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
      }}
    >
      <Text
        style={{
          width: 52,
          ...theme.typography.caption,
          fontSize: 10,
          textTransform: 'none',
          color: theme.colors.primary,
          textAlign: 'right',
          paddingRight: theme.spacing.xs,
        }}
      >
        {timeLabel}
      </Text>
      <View style={{ flex: 1, height: 2, backgroundColor: theme.colors.primary }} />
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: theme.colors.primary,
          marginRight: theme.spacing.xs,
        }}
      />
    </View>
  );
}

export function HourGridLines({
  hours,
  hourHeight = CALENDAR_HOUR_HEIGHT,
}: {
  hours: number[];
  hourHeight?: number;
}) {
  const theme = useTheme();

  return (
    <>
      {hours.map((hour, index) => (
        <View
          key={hour}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: index * hourHeight,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
          }}
        />
      ))}
    </>
  );
}
