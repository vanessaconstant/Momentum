import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { BUILD_PLAN_STEPS } from '@/features/dream/constants';
import {
  generateAndSavePlan,
  PlanGenerationError,
} from '@/services/planGeneration.service';

export type BuildStepStatus = 'pending' | 'active' | 'done';

const STEP_INTERVAL_MS = 1400;

function formatError(error: unknown): string {
  if (error instanceof PlanGenerationError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Something went wrong while building your plan. Please try again.';
}

export function useBuildingPlan(draftId: string | undefined) {
  const router = useRouter();
  const [stepStatuses, setStepStatuses] = useState<BuildStepStatus[]>(
    BUILD_PLAN_STEPS.map(() => 'pending'),
  );
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const hasStartedRef = useRef(false);
  const animationRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAnimation = useCallback(() => {
    if (animationRef.current) {
      clearInterval(animationRef.current);
      animationRef.current = null;
    }
  }, []);

  const startAnimation = useCallback(() => {
    stopAnimation();
    let index = 0;
    setStepStatuses(BUILD_PLAN_STEPS.map((_, i) => (i === 0 ? 'active' : 'pending')));

    animationRef.current = setInterval(() => {
      index += 1;
      setStepStatuses((prev) => {
        const next = [...prev];
        if (index - 1 >= 0 && index - 1 < next.length) {
          next[index - 1] = 'done';
        }
        if (index < BUILD_PLAN_STEPS.length) {
          next[index] = 'active';
        }
        return next;
      });

      if (index >= BUILD_PLAN_STEPS.length - 1) {
        stopAnimation();
      }
    }, STEP_INTERVAL_MS);
  }, [stopAnimation]);

  const runGeneration = useCallback(async () => {
    if (!draftId) return;

    setError(null);
    setIsComplete(false);
    setIsGenerating(true);
    startAnimation();

    try {
      await generateAndSavePlan(draftId);
      stopAnimation();
      setStepStatuses(BUILD_PLAN_STEPS.map(() => 'done'));
      setIsComplete(true);
    } catch (err) {
      stopAnimation();
      setStepStatuses(BUILD_PLAN_STEPS.map(() => 'pending'));
      setError(formatError(err));
    } finally {
      setIsGenerating(false);
    }
  }, [draftId, startAnimation, stopAnimation]);

  const retry = useCallback(() => {
    void runGeneration();
  }, [runGeneration]);

  useEffect(() => {
    if (!draftId || hasStartedRef.current) return;
    hasStartedRef.current = true;
    void runGeneration();
  }, [draftId, runGeneration]);

  useEffect(() => {
    if (!isComplete || !draftId) return;

    const timer = setTimeout(() => {
      router.replace({
        pathname: '/dream/review',
        params: { draft_id: draftId },
      });
    }, 800);

    return () => clearTimeout(timer);
  }, [draftId, isComplete, router]);

  useEffect(() => () => stopAnimation(), [stopAnimation]);

  return {
    steps: BUILD_PLAN_STEPS,
    stepStatuses,
    error,
    isGenerating,
    isComplete,
    retry,
  };
}
