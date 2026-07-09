import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';

import { theme } from '@/styles/theme';

export type SkeletonVariant = 'text' | 'circle' | 'rect';

export interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  width?: number | `${number}%`;
  height?: number;
  style?: ViewStyle;
}

export function LoadingSkeleton({
  variant = 'rect',
  width = '100%',
  height,
  style,
}: LoadingSkeletonProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const resolvedHeight =
    height ??
    (variant === 'text'
      ? theme.componentSizes.skeleton.sm
      : variant === 'circle'
        ? theme.componentSizes.skeleton.lg
        : theme.componentSizes.skeleton.md);

  const borderRadius =
    variant === 'circle' ? theme.radii.full : variant === 'text' ? theme.radii.sm : theme.radii.md;

  const resolvedWidth = variant === 'circle' ? resolvedHeight : width;

  return (
    <Animated.View
      style={[
        styles.base,
        {
          width: resolvedWidth,
          height: resolvedHeight,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

/** Convenience group for common list-loading layouts */
export function LoadingSkeletonGroup() {
  return (
    <View style={groupStyles.container}>
      <View style={groupStyles.row}>
        <LoadingSkeleton height={40} variant="circle" width={40} />
        <View style={groupStyles.column}>
          <LoadingSkeleton height={14} variant="text" width="70%" />
          <LoadingSkeleton height={12} variant="text" width="45%" />
        </View>
      </View>
      <LoadingSkeleton height={80} variant="rect" />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: theme.colors.skeleton,
  },
});

const groupStyles = StyleSheet.create({
  container: {
    gap: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    alignItems: 'center',
  },
  column: {
    flex: 1,
    gap: theme.spacing.sm,
  },
});
