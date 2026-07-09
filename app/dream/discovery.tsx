import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { DiscoveryQuestionField } from '@/components/DiscoveryQuestionField';
import {
  DREAM_BUILDER_TOTAL_STEPS,
  DREAM_DISCOVERY_STEP,
} from '@/features/dream/constants';
import { useDiscoveryWizard } from '@/features/dream/useDiscoveryWizard';
import { usePlanDraft } from '@/hooks/queries';
import { useTheme } from '@/styles/createTheme';

export default function DiscoveryScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { draft_id: draftIdParam } = useLocalSearchParams<{ draft_id?: string }>();
  const draftId = typeof draftIdParam === 'string' ? draftIdParam : undefined;

  const { data: draft, isLoading: draftLoading, isError } = usePlanDraft(draftId);
  const wizard = useDiscoveryWizard(draft);

  useEffect(() => {
    if (!draftId && !draftLoading) {
      router.replace('/dream');
    }
  }, [draftId, draftLoading, router]);

  const finishDiscovery = useCallback(() => {
    router.push({
      pathname: '/dream/building',
      params: { draft_id: draftId! },
    });
  }, [draftId, router]);

  const handleNext = useCallback(async () => {
    const finished = await wizard.goNext();
    if (finished) finishDiscovery();
  }, [finishDiscovery, wizard]);

  const handleSkip = useCallback(async () => {
    const finished = await wizard.skip();
    if (finished) finishDiscovery();
  }, [finishDiscovery, wizard]);

  if (!draftId || draftLoading || wizard.isLoading) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          gap: theme.spacing.md,
        }}
      >
        <ActivityIndicator color={theme.colors.primary} size="large" />
        <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
          Preparing your questions...
        </Text>
      </SafeAreaView>
    );
  }

  if (isError || !draft || wizard.error) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          padding: theme.spacing['2xl'],
          justifyContent: 'center',
          gap: theme.spacing.lg,
        }}
      >
        <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary }}>
          {wizard.error ?? "We couldn't load your dream session. Please try again."}
        </Text>
        <Button fullWidth label="Back to Dream Capture" onPress={() => router.replace('/dream')} />
      </SafeAreaView>
    );
  }

  const question = wizard.state?.questions[wizard.currentIndex];
  const totalQuestions = wizard.state?.questions.length ?? 0;

  if (!question || !wizard.state) {
    return null;
  }

  const isLastQuestion = wizard.currentIndex >= totalQuestions - 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ paddingHorizontal: theme.spacing.lg, paddingTop: theme.spacing.md, gap: theme.spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => (wizard.currentIndex > 0 ? wizard.goBack() : router.back())}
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
            Step {DREAM_DISCOVERY_STEP} of {DREAM_BUILDER_TOTAL_STEPS}
          </Text>
        </View>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: theme.colors.progressTrack }}>
          <View
            style={{
              height: 4,
              borderRadius: 2,
              backgroundColor: theme.colors.progressFill,
              width: `${(DREAM_DISCOVERY_STEP / DREAM_BUILDER_TOTAL_STEPS) * 100}%`,
            }}
          />
        </View>
        <Text
          style={{
            ...theme.typography.caption,
            fontSize: 11,
            textTransform: 'none',
            color: theme.colors.textMuted,
            textAlign: 'right',
          }}
        >
          Question {wizard.currentIndex + 1} of {totalQuestions}
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: theme.spacing['2xl'],
            paddingTop: theme.spacing['2xl'],
            paddingBottom: theme.spacing.lg,
            gap: theme.spacing.xl,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: theme.spacing.md }}>
            <Text style={{ ...theme.typography.h2, color: theme.colors.textPrimary }}>
              {question.label}
            </Text>
            {question.help_text ? (
              <Text style={{ ...theme.typography.body, color: theme.colors.textSecondary, lineHeight: 22 }}>
                {question.help_text}
              </Text>
            ) : null}
            <Text
              style={{
                ...theme.typography.bodySmall,
                color: theme.colors.textMuted,
                fontStyle: 'italic',
              }}
            >
              Your dream: {draft.dream_text}
            </Text>
          </View>

          <DiscoveryQuestionField
            error={wizard.validationError}
            question={question}
            value={wizard.currentAnswer}
            onChange={wizard.setCurrentAnswer}
          />

          {wizard.state.source === 'fallback' ? (
            <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textMuted }}>
              Using offline questions — your answers are still saved.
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
            gap: theme.spacing.sm,
          }}
        >
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {wizard.currentIndex > 0 ? (
              <Button
                label="Back"
                style={{ flex: 1 }}
                variant="outline"
                onPress={wizard.goBack}
              />
            ) : null}
            {question.skippable ? (
              <Button
                disabled={wizard.isSaving}
                label="Skip"
                style={{ flex: 1 }}
                variant="ghost"
                onPress={handleSkip}
              />
            ) : null}
            <Button
              disabled={wizard.isSaving}
              label={isLastQuestion ? 'Continue to Building Plan' : 'Next'}
              loading={wizard.isSaving}
              style={{ flex: 1 }}
              onPress={handleNext}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
