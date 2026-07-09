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
  createHabit,
  getHabitById,
  listHabits,
  restoreHabit,
  softDeleteHabit,
  updateHabit,
  type HabitListOptions,
} from '@/services/habits.service';
import type { CreateHabitInput, UpdateHabitInput } from '@/schemas';
import type { Habit } from '@/types/entities';

export function useHabits(
  options: HabitListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Habit[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.habits.list(options),
    queryFn: () => listHabits(options),
    ...queryOptions,
  });
}

export function useHabit(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Habit, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.habits.detail(id ?? ''),
    queryFn: () => getHabitById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateHabit(
  options?: UseMutationOptions<Habit, ServiceError, CreateHabitInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createHabit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
    },
    ...options,
  });
}

export function useUpdateHabit(
  options?: UseMutationOptions<Habit, ServiceError, { id: string; input: UpdateHabitInput }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updateHabit(id, input),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.lists() });
    },
    ...options,
  });
}

export function useDeleteHabit(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteHabit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
    },
    ...options,
  });
}

export function useRestoreHabit(options?: UseMutationOptions<Habit, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreHabit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.habits.all });
    },
    ...options,
  });
}
