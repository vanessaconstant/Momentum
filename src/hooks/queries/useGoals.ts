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
  createGoal,
  getGoalById,
  listGoals,
  restoreGoal,
  softDeleteGoal,
  updateGoal,
  type GoalListOptions,
} from '@/services/goals.service';
import type { CreateGoalInput, UpdateGoalInput } from '@/schemas';
import type { Goal } from '@/types/entities';

type GoalQueryOptions = Omit<UseQueryOptions<Goal[], ServiceError>, 'queryKey' | 'queryFn'>;
type GoalDetailOptions = Omit<UseQueryOptions<Goal, ServiceError>, 'queryKey' | 'queryFn'>;

export function useGoals(options: GoalListOptions = {}, queryOptions?: GoalQueryOptions) {
  return useQuery({
    queryKey: queryKeys.goals.list(options),
    queryFn: () => listGoals(options),
    ...queryOptions,
  });
}

export function useGoal(id: string | undefined, queryOptions?: GoalDetailOptions) {
  return useQuery({
    queryKey: queryKeys.goals.detail(id ?? ''),
    queryFn: () => getGoalById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateGoal(
  options?: UseMutationOptions<Goal, ServiceError, CreateGoalInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGoal,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateGoal(
  options?: UseMutationOptions<Goal, ServiceError, { id: string; input: UpdateGoalInput }>,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = options ?? {};
  return useMutation({
    ...rest,
    mutationFn: ({ id, input }) => updateGoal(id, input),
    onSuccess: (data, variables, context, mutation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.lists() });
      onSuccess?.(data, variables, context, mutation);
    },
  });
}

export function useDeleteGoal(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteGoal,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useRestoreGoal(options?: UseMutationOptions<Goal, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreGoal,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}
