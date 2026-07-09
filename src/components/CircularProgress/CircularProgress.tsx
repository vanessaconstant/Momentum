import { ActivityIndicator, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { theme } from '@/styles/theme';

export type CircularProgressSize = 'sm' | 'md' | 'lg';

export interface CircularProgressProps {
  /** Value between 0 and 1. Omit for indeterminate spinner. */
  progress?: number;
  size?: CircularProgressSize;
  color?: string;
  trackColor?: string;
  showLabel?: boolean;
  style?: ViewStyle;
}

export function CircularProgress({
  progress,
  size = 'md',
  color = theme.colors.progressFill,
  trackColor = theme.colors.progressTrack,
  showLabel = false,
  style,
}: CircularProgressProps) {
  const dimension = theme.componentSizes.circularProgress[size];
  const isIndeterminate = progress === undefined;

  if (isIndeterminate) {
    return (
      <View style={[styles.container, { width: dimension, height: dimension }, style]}>
        <ActivityIndicator color={color} size={size === 'sm' ? 'small' : 'large'} />
      </View>
    );
  }

  const clampedProgress = Math.min(1, Math.max(0, progress));
  const strokeWidth = size === 'sm' ? 3 : size === 'md' ? 4 : 5;

  return (
    <View style={[styles.container, { width: dimension, height: dimension }, style]}>
      <View
        style={[
          styles.ring,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            borderWidth: strokeWidth,
            borderColor: trackColor,
          },
        ]}
      />
      <View
        style={[
          styles.arc,
          {
            width: dimension,
            height: dimension,
            borderRadius: dimension / 2,
            borderWidth: strokeWidth,
            borderColor: color,
            borderTopColor: clampedProgress > 0.25 ? color : theme.colors.transparent,
            borderRightColor: clampedProgress > 0.5 ? color : theme.colors.transparent,
            borderBottomColor: clampedProgress > 0.75 ? color : theme.colors.transparent,
            borderLeftColor: clampedProgress > 0 ? color : theme.colors.transparent,
            transform: [{ rotate: '-90deg' }],
          },
        ]}
      />
      {showLabel ? (
        <Text style={[styles.label, { fontSize: size === 'sm' ? 9 : size === 'md' ? 11 : 13 }]}>
          {Math.round(clampedProgress * 100)}%
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
  },
  arc: {
    position: 'absolute',
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.textPrimary,
    fontWeight: theme.fontWeight.semibold,
  },
});
