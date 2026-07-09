import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { formatCountdown } from '@/lib/focusTimer';
import { useTheme } from '@/styles/createTheme';

interface FocusTimerCircleProps {
  progress: number;
  displaySeconds: number;
  active?: boolean;
}

export function FocusTimerCircle({ progress, displaySeconds, active = false }: FocusTimerCircleProps) {
  const theme = useTheme();
  const size = active ? 320 : 280;
  const strokeWidth = active ? 14 : 12;
  const innerSize = size - strokeWidth * 4;
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clampedProgress);
  const innerRadius = (innerSize - 6) / 2;
  const innerCircumference = 2 * Math.PI * innerRadius;

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
          ...theme.shadows.lg,
        }}
      >
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            r={radius}
            stroke={theme.colors.progressTrack}
            strokeWidth={strokeWidth}
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            fill="none"
            origin={`${size / 2}, ${size / 2}`}
            r={radius}
            rotation="-90"
            stroke={theme.colors.primary}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            strokeWidth={strokeWidth}
          />
        </Svg>

        <View
          style={{
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: theme.colors.backgroundSecondary,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <Svg width={innerSize} height={innerSize} style={{ position: 'absolute' }}>
            <Circle
              cx={innerSize / 2}
              cy={innerSize / 2}
              fill="none"
              r={innerRadius}
              stroke={theme.colors.border}
              strokeDasharray={`${innerCircumference / 60} ${innerCircumference / 60}`}
              strokeWidth={1.5}
            />
          </Svg>

          <View style={{ alignItems: 'center', gap: theme.spacing.sm }}>
            <Ionicons color={theme.colors.primary} name="time-outline" size={16} />
            <Text
              style={{
                fontSize: active ? 56 : 48,
                lineHeight: active ? 64 : 56,
                fontWeight: theme.fontWeight.regular,
                color: theme.colors.textPrimary,
                fontVariant: ['tabular-nums'],
              }}
            >
              {formatCountdown(displaySeconds)}
            </Text>
            <View
              style={{
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs,
                borderRadius: theme.radii.full,
                backgroundColor: theme.colors.primaryMuted,
              }}
            >
              <Text style={{ ...theme.typography.caption, textTransform: 'none', color: theme.colors.primary }}>
                Focus Time
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
