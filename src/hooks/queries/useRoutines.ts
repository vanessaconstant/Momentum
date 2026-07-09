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
  createRoutine,
  createRoutineStep,
  getRoutineById,
  listRoutineSteps,
  listRoutines,
  restoreRoutine,
  softDeleteRoutine,
  softDeleteRoutineStep,
  updateRoutine,
  updateRoutineStep,
  type RoutineListOptions,
} from '@/services/routines.service';
import type { CreateRoutineInput, UpdateRoutineInput, UpdateRoutineStepInput } from '@/schemas';
import type { Routine, RoutineStep } from '@/types/entities';

export function useRoutines(
  options: RoutineListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Routine[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.routines.list(options),
    queryFn: () => listRoutines(options),
    ...queryOptions,
  });
}

export function useRoutine(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Routine, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.routines.detail(id ?? ''),
    queryFn: () => getRoutineById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useRoutineSteps(
  routineId: string | undefined,
  queryOptions?: Omit<UseQueryOptions<RoutineStep[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.routines.steps(routineId ?? ''),
    queryFn: () => listRoutineSteps(routineId!),
    enabled: Boolean(routineId),
    ...queryOptions,
  });
}

export function useCreateRoutine(
  options?: UseMutationOptions<Routine, ServiceError, CreateRoutineInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRoutine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.all });
    },
    ...options,
  });
}

export function useUpdateRoutine(
  options?: UseMutationOptions<Routine, ServiceError, { id: string; input: UpdateRoutineInput }>,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = options ?? {};
  return useMutation({
    ...rest,
    mutationFn: ({ id, input }) => updateRoutine(id, input),
    onSuccess: (data, variables, context, mutation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.lists() });
      onSuccess?.(data, variables, context, mutation);
    },
  });
}

export function useDeleteRoutine(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteRoutine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.all });
    },
    ...options,
  });
}

export function useRestoreRoutine(options?: UseMutationOptions<Routine, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreRoutine,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.all });
    },
    ...options,
  });
}

export function useCreateRoutineStep(
  options?: UseMutationOptions<
    RoutineStep,
    ServiceError,
    Parameters<typeof createRoutineStep>[0]
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRoutineStep,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.steps(data.routine_id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}

export function useUpdateRoutineStep(
  options?: UseMutationOptions<
    RoutineStep,
    ServiceError,
    { id: string; input: UpdateRoutineStepInput }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updateRoutineStep(id, input),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.steps(data.routine_id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}

export function useDeleteRoutineStep(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteRoutineStep,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}
