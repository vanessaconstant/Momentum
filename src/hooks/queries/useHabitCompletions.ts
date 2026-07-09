import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import { ServiceError } from '@/lib/serviceUtils';
import {
  completeHabit,
  listHabitCompletions,
  toggleHabitCompletion,
  uncompleteHabit,
  type HabitCompletion,
} from '@/services/habitCompletions.service';
import type { Habit } from '@/types/entities';

export function useHabitCompletions(
  habitId: string | undefined,
  queryOptions?: Omit<UseQueryOptions<HabitCompletion[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.habits.completions(habitId ?? ''),
    queryFn: () => listHabitCompletions(habitId!, { limit: 90 }),
    enabled: Boolean(habitId),
    ...queryOptions,
  });
}

export function useToggleHabitCompletion(
  options?: UseMutationOptions<Habit, ServiceError, { habitId: string; completedOn?: string }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, completedOn }) => toggleHabitCompletion(habitId, completedOn),
    onSuccess: (_data, { habitId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.completions(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.detail(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}

export function useCompleteHabit(
  options?: UseMutationOptions<Habit, ServiceError, { habitId: string; completedOn?: string }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, completedOn }) => completeHabit(habitId, { completed_on: completedOn }),
    onSuccess: (_data, { habitId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.completions(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.detail(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}

export function useUncompleteHabit(
  options?: UseMutationOptions<Habit, ServiceError, { habitId: string; completedOn?: string }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, completedOn }) => uncompleteHabit(habitId, completedOn),
    onSuccess: (_data, { habitId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.completions(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.detail(habitId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}
