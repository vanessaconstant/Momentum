import { View, ViewStyle } from 'react-native';

import { useTheme } from '@/styles/createTheme';

export type ProgressBarSize = 'sm' | 'md' | 'lg';

export interface ProgressBarProps {
  progress: number;
  size?: ProgressBarSize;
  color?: string;
  trackColor?: string;
  style?: ViewStyle;
}

export function ProgressBar({
  progress,
  size = 'md',
  color,
  trackColor,
  style,
}: ProgressBarProps) {
  const theme = useTheme();
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const height = theme.componentSizes.progressBar[size];

  return (
    <View
      style={[
        { width: '100%', borderRadius: theme.radii.full, overflow: 'hidden', height, backgroundColor: trackColor ?? theme.colors.progressTrack },
        style,
      ]}
    >
      <View
        style={{
          height: '100%',
          width: `${clampedProgress * 100}%`,
          backgroundColor: color ?? theme.colors.progressFill,
          borderRadius: theme.radii.full,
        }}
      />
    </View>
  );
}
