import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { TextArea } from '@/components/TextArea';
import {
  DREAM_BUILDER_TOTAL_STEPS,
  DREAM_CAPTURE_STEP,
  DREAM_CURRENT_STEP_DISCOVERY_STARTED,
  DREAM_EXAMPLE_CHIPS,
} from '@/features/dream/constants';
import { parseDiscoveryState } from '@/features/dream/discoveryState';
import { useCreatePlanDraft, usePlanDrafts } from '@/hooks/queries';
import { detectDreamCategory } from '@/lib/detectDreamCategory';
import { ServiceError } from '@/lib/serviceUtils';
import { useTheme } from '@/styles/createTheme';

function DreamFlowHeader({ step, total }: { step: number; total: number }) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View
      style={{
        paddingHorizontal: theme.spacing.lg,
        paddingTop: theme.spacing.md,
        gap: theme.spacing.sm,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.back()}
        >
          <Ionicons color={theme.colors.textPrimary} name="arrow-back" size={24} />
        </Pressable>
        <Text
          style={{
            ...theme.typography.caption,
            fontSize: 11,
            textTransform: 'none',
            color: theme.colors.textMuted,
          }}
        >
          Step {step} of {total}
        </Text>
      </View>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: theme.colors.progressTrack }}>
        <View
          style={{
            height: 4,
            borderRadius: 2,
            backgroundColor: theme.colors.progressFill,
            width: `${(step / total) * 100}%`,
          }}
        />
      </View>
    </View>
  );
}

export default function DreamCaptureScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [dreamText, setDreamText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const createPlanDraft = useCreatePlanDraft();
  const { data: drafts = [] } = usePlanDrafts();

  const resumableDraft = drafts.find((draft) => {
    if (
      draft.current_step !== 'discovery_started' &&
      draft.current_step !== 'discovery_in_progress'
    ) {
      return false;
    }
    const state = parseDiscoveryState(draft.raw_discovery_answers);
    return Boolean(state?.questions.length && !state.completed_at);
  });

  const trimmedDream = dreamText.trim();
  const canContinue = trimmedDream.length > 0;

  const handleContinue = useCallback(async () => {
    if (!canContinue || createPlanDraft.isPending) return;

    setErrorMessage(null);

    try {
      const draft = await createPlanDraft.mutateAsync({
        dream_text: trimmedDream,
        dream_category: detectDreamCategory(trimmedDream),
        status: 'draft',
        current_step: DREAM_CURRENT_STEP_DISCOVERY_STARTED,
      });

      router.push({
        pathname: '/dream/discovery',
        params: { draft_id: draft.id },
      });
    } catch (error) {
      const message =
        error instanceof ServiceError
          ? error.message
          : 'Something went wrong saving your dream. Please try again.';
      setErrorMessage(message);
    }
  }, [canContinue, createPlanDraft, router, trimmedDream]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <DreamFlowHeader step={DREAM_CAPTURE_STEP} total={DREAM_BUILDER_TOTAL_STEPS} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: theme.spacing['2xl'],
            paddingTop: theme.spacing['3xl'],
            paddingBottom: theme.spacing.lg,
            gap: theme.spacing['2xl'],
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: theme.spacing.md }}>
            <Text style={{ ...theme.typography.h1, color: theme.colors.textPrimary }}>
              What is one dream you&apos;d love to accomplish?
            </Text>
            <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary, lineHeight: 24 }}>
              Big or small, Momentum will help you turn it into a plan.
            </Text>
          </View>

          {resumableDraft ? (
            <Pressable
              accessibilityRole="button"
              style={{
                padding: theme.spacing.lg,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.colors.primaryMuted,
                borderWidth: 1,
                borderColor: theme.colors.primary,
                gap: theme.spacing.xs,
              }}
              onPress={() =>
                router.push({
                  pathname: '/dream/discovery',
                  params: { draft_id: resumableDraft.id },
                })
              }
            >
              <Text style={{ ...theme.typography.label, color: theme.colors.primary }}>
                Continue where you left off
              </Text>
              <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                {resumableDraft.dream_text}
              </Text>
            </Pressable>
          ) : null}

          <TextArea
            accessibilityLabel="Describe your dream"
            minHeight={168}
            placeholder="Share what you want to accomplish..."
            value={dreamText}
            onChangeText={(text) => {
              setDreamText(text);
              if (errorMessage) setErrorMessage(null);
            }}
          />

          <View style={{ gap: theme.spacing.md }}>
            <Text style={{ ...theme.typography.label, color: theme.colors.textMuted }}>
              Need inspiration?
            </Text>
            <ScrollView
              horizontal
              contentContainerStyle={{ gap: theme.spacing.sm, paddingRight: theme.spacing.sm }}
              showsHorizontalScrollIndicator={false}
            >
              {DREAM_EXAMPLE_CHIPS.map((example) => {
                const isSelected = trimmedDream === example;
                return (
                  <Pressable
                    key={example}
                    accessibilityLabel={`Use example: ${example}`}
                    accessibilityRole="button"
                    style={{
                      paddingHorizontal: theme.spacing.lg,
                      paddingVertical: theme.spacing.sm,
                      borderRadius: theme.radii.full,
                      backgroundColor: isSelected
                        ? theme.colors.primaryMuted
                        : theme.colors.backgroundTertiary,
                      borderWidth: 1,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                    }}
                    onPress={() => {
                      setDreamText(example);
                      if (errorMessage) setErrorMessage(null);
                    }}
                  >
                    <Text
                      style={{
                        ...theme.typography.bodySmall,
                        fontWeight: theme.fontWeight.medium,
                        color: isSelected ? theme.colors.primary : theme.colors.textSecondary,
                      }}
                    >
                      {example}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <Pressable
            accessibilityLabel="Voice input coming soon"
            accessibilityRole="button"
            accessibilityState={{ disabled: true }}
            disabled
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: theme.spacing.sm,
              paddingHorizontal: theme.spacing.lg,
              paddingVertical: theme.spacing.md,
              borderRadius: theme.radii.lg,
              borderWidth: 1,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.backgroundSecondary,
              opacity: 0.7,
            }}
          >
            <Ionicons color={theme.colors.textMuted} name="mic-outline" size={20} />
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
              Voice input — Coming soon
            </Text>
          </Pressable>

          {errorMessage ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.error }}>
              {errorMessage}
            </Text>
          ) : null}
        </ScrollView>

        <View
          style={{
            paddingHorizontal: theme.spacing['2xl'],
            paddingBottom: theme.spacing['2xl'],
            paddingTop: theme.spacing.md,
            borderTopWidth: 1,
            borderTopColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          }}
        >
          <Button
            disabled={!canContinue}
            fullWidth
            label="Continue"
            loading={createPlanDraft.isPending}
            onPress={handleContinue}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
