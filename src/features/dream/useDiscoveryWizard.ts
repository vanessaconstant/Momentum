import { useCallback, useEffect, useState } from 'react';

import {
  getAnswerForQuestion,
  getResumeQuestionIndex,
  setAnswerForQuestion,
  validateAnswerForQuestion,
} from '@/features/dream/discoveryState';
import { loadOrFetchDiscoveryQuestions, saveDiscoveryState } from '@/services/discovery.service';
import type { DiscoveryAnswerValue, DiscoveryState } from '@/types/discovery';
import type { PlanDraft } from '@/types/entities';
import { ServiceError } from '@/lib/serviceUtils';

interface UseDiscoveryWizardResult {
  state: DiscoveryState | null;
  currentIndex: number;
  currentAnswer: DiscoveryAnswerValue;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  validationError: string | null;
  setCurrentAnswer: (value: DiscoveryAnswerValue) => void;
  goNext: () => Promise<boolean>;
  goBack: () => void;
  skip: () => Promise<boolean>;
}

export function useDiscoveryWizard(draft: PlanDraft | undefined): UseDiscoveryWizardResult {
  const [state, setState] = useState<DiscoveryState | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState<DiscoveryAnswerValue>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!draft) return;

    let cancelled = false;

    async function init() {
      if (!draft) return;
      setIsLoading(true);
      setError(null);
      try {
        const { state: loaded } = await loadOrFetchDiscoveryQuestions(draft);
        if (cancelled) return;
        const resumeIndex = getResumeQuestionIndex(loaded);
        setState(loaded);
        setCurrentIndex(resumeIndex);
        setCurrentAnswer(getAnswerForQuestion(loaded, loaded.questions[resumeIndex].id));
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ServiceError
            ? err.message
            : 'Could not load discovery questions. Please try again.',
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [draft]);

  const persistState = useCallback(
    async (nextState: DiscoveryState) => {
      if (!draft) return null;
      setIsSaving(true);
      try {
        const saved = await saveDiscoveryState(draft.id, nextState);
        setState(saved);
        return saved;
      } finally {
        setIsSaving(false);
      }
    },
    [draft],
  );

  const goNext = useCallback(async () => {
    if (!state || !draft) return false;
    const question = state.questions[currentIndex];
    const validation = validateAnswerForQuestion(question, currentAnswer);
    if (validation) {
      setValidationError(validation);
      return false;
    }

    setValidationError(null);
    const withAnswer = setAnswerForQuestion(state, question.id, currentAnswer);
    const isLast = currentIndex >= withAnswer.questions.length - 1;

    const nextState: DiscoveryState = {
      ...withAnswer,
      current_question_index: isLast ? currentIndex : currentIndex + 1,
      completed_at: isLast ? new Date().toISOString() : null,
    };

    const saved = await persistState(nextState);
    if (!saved) return false;

    if (isLast) return true;

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setCurrentAnswer(getAnswerForQuestion(saved, saved.questions[nextIndex].id));
    return false;
  }, [currentAnswer, currentIndex, draft, persistState, state]);

  const goBack = useCallback(() => {
    if (!state || currentIndex === 0) return;
    const prevIndex = currentIndex - 1;
    setValidationError(null);
    setCurrentIndex(prevIndex);
    setCurrentAnswer(getAnswerForQuestion(state, state.questions[prevIndex].id));
  }, [currentIndex, state]);

  const skip = useCallback(async () => {
    if (!state || !draft) return false;
    const question = state.questions[currentIndex];
    if (!question.skippable) return false;

    setValidationError(null);
    const withAnswer = setAnswerForQuestion(state, question.id, null);
    const isLast = currentIndex >= withAnswer.questions.length - 1;

    const nextState: DiscoveryState = {
      ...withAnswer,
      current_question_index: isLast ? currentIndex : currentIndex + 1,
      completed_at: isLast ? new Date().toISOString() : null,
    };

    const saved = await persistState(nextState);
    if (!saved) return false;

    if (isLast) return true;

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);
    setCurrentAnswer(getAnswerForQuestion(saved, saved.questions[nextIndex].id));
    return false;
  }, [currentIndex, draft, persistState, state]);

  return {
    state,
    currentIndex,
    currentAnswer,
    isLoading,
    isSaving,
    error,
    validationError,
    setCurrentAnswer,
    goNext,
    goBack,
    skip,
  };
}
