import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import { ServiceError } from '@/lib/serviceUtils';
import {
  changeDuration,
  moveToNextWeek,
  moveToToday,
  moveToTomorrow,
  pickDateTime,
  removeFromCalendar,
  undoReschedule,
} from '@/services/reschedule.service';
import { useRescheduleUndoStore } from '@/stores/rescheduleUndoStore';
import type {
  RescheduleDateTimeInput,
  RescheduleResult,
  RescheduleTarget,
} from '@/types/reschedule';

function invalidateRescheduleQueries(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.calendar.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.missedTasks.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.milestones.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.activityLog.all });
}

function useRescheduleMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<RescheduleResult>,
  options?: UseMutationOptions<RescheduleResult, ServiceError, TVariables>,
) {
  const queryClient = useQueryClient();
  const showUndo = useRescheduleUndoStore((state) => state.show);

  return useMutation({
    ...options,
    mutationFn,
    onSuccess: (result, variables, onMutateResult, context) => {
      invalidateRescheduleQueries(queryClient);
      showUndo(result.message, result.target, result.snapshot);
      options?.onSuccess?.(result, variables, onMutateResult, context);
    },
  });
}

export function useMoveToToday() {
  return useRescheduleMutation((target: RescheduleTarget) => moveToToday(target));
}

export function useMoveToTomorrow() {
  return useRescheduleMutation((target: RescheduleTarget) => moveToTomorrow(target));
}

export function useMoveToNextWeek() {
  return useRescheduleMutation((target: RescheduleTarget) => moveToNextWeek(target));
}

export function usePickDateTime() {
  return useRescheduleMutation(({ target, input }: { target: RescheduleTarget; input: RescheduleDateTimeInput }) =>
    pickDateTime(target, input),
  );
}

export function useChangeDuration() {
  return useRescheduleMutation(({ target, durationMinutes }: { target: RescheduleTarget; durationMinutes: number }) =>
    changeDuration(target, durationMinutes),
  );
}

export function useRemoveFromCalendar() {
  return useRescheduleMutation((target: RescheduleTarget) => removeFromCalendar(target));
}

export function useUndoReschedule() {
  const queryClient = useQueryClient();
  const clearUndo = useRescheduleUndoStore((state) => state.clear);

  return useMutation({
    mutationFn: async ({ target, snapshot }: { target: RescheduleTarget; snapshot: NonNullable<ReturnType<typeof useRescheduleUndoStore.getState>['snapshot']> }) => {
      await undoReschedule(target, snapshot);
    },
    onSuccess: () => {
      invalidateRescheduleQueries(queryClient);
      clearUndo();
    },
  });
}
