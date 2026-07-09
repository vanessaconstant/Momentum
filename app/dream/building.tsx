import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { useBuildingPlan } from '@/features/dream/useBuildingPlan';
import { useTheme } from '@/styles/createTheme';

function PulsingDot({ color }: { color: string }) {
  const pulse = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.6,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={{
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: color,
        opacity: pulse,
        transform: [
          {
            scale: pulse.interpolate({
              inputRange: [0.6, 1],
              outputRange: [0.85, 1.1],
            }),
          },
        ],
      }}
    />
  );
}

export default function BuildingScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { draft_id: draftIdParam } = useLocalSearchParams<{ draft_id?: string }>();
  const draftId = typeof draftIdParam === 'string' ? draftIdParam : undefined;

  const { steps, stepStatuses, error, isGenerating, retry } = useBuildingPlan(draftId);

  useEffect(() => {
    if (!draftId) {
      router.replace('/dream');
    }
  }, [draftId, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          flex: 1,
          padding: theme.spacing['2xl'],
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing['3xl'],
        }}
      >
        <View style={{ gap: theme.spacing.md, alignItems: 'center' }}>
          <Text
            style={{
              ...theme.typography.h1,
              color: theme.colors.textPrimary,
              textAlign: 'center',
            }}
          >
            Building your plan...
          </Text>
          <Text
            style={{
              ...theme.typography.body,
              color: theme.colors.textSecondary,
              textAlign: 'center',
            }}
          >
            {error
              ? 'We hit a snag, but you can try again.'
              : 'This usually takes 30–60 seconds.'}
          </Text>
        </View>

        <View
          style={{
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: theme.colors.primaryMuted,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons color={theme.colors.primary} name="hardware-chip-outline" size={48} />
        </View>

        <View style={{ width: '100%', gap: theme.spacing.md }}>
          {steps.map((label, index) => {
            const status = stepStatuses[index] ?? 'pending';
            return (
              <View
                key={label}
                style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
              >
                {status === 'done' ? (
                  <Ionicons color={theme.colors.success} name="checkmark-circle" size={22} />
                ) : status === 'active' ? (
                  <PulsingDot color={theme.colors.primary} />
                ) : (
                  <Ionicons color={theme.colors.textMuted} name="ellipse-outline" size={22} />
                )}
                <Text
                  style={{
                    ...theme.typography.body,
                    color:
                      status === 'pending' ? theme.colors.textMuted : theme.colors.textPrimary,
                    fontWeight:
                      status === 'active' ? theme.fontWeight.semibold : theme.fontWeight.regular,
                  }}
                >
                  {label}
                </Text>
              </View>
            );
          })}
        </View>

        {error ? (
          <View style={{ width: '100%', gap: theme.spacing.md }}>
            <View
              style={{
                padding: theme.spacing.md,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.surface,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
                {error}
              </Text>
            </View>
            <Button label="Try again" onPress={retry} disabled={isGenerating} />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}
