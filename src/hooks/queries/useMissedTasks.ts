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
  completeMissedTask,
  deleteMissedTask,
  getUnresolvedMissedTaskCount,
  moveMissedTaskToBacklog,
  moveMissedTaskToLater,
  rescheduleMissedTask,
} from '@/services/missedTasks.service';
import type { RescheduleMissedTaskInput } from '@/schemas/missedTasks';
import type { Task } from '@/types/entities';

function invalidateMissedQueries(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: queryKeys.missedTasks.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
}

export function useMissedTaskCount(
  queryOptions?: Omit<UseQueryOptions<number, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.missedTasks.count(),
    queryFn: getUnresolvedMissedTaskCount,
    ...queryOptions,
  });
}

export function useCompleteMissedTask(
  options?: UseMutationOptions<Task, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeMissedTask,
    onSuccess: () => invalidateMissedQueries(queryClient),
    ...options,
  });
}

export function useRescheduleMissedTask(
  options?: UseMutationOptions<Task, ServiceError, { taskId: string; input: RescheduleMissedTaskInput }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, input }) => rescheduleMissedTask(taskId, input),
    onSuccess: () => invalidateMissedQueries(queryClient),
    ...options,
  });
}

export function useMoveMissedTaskToLater(
  options?: UseMutationOptions<Task, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: moveMissedTaskToLater,
    onSuccess: () => invalidateMissedQueries(queryClient),
    ...options,
  });
}

export function useMoveMissedTaskToBacklog(
  options?: UseMutationOptions<Task, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: moveMissedTaskToBacklog,
    onSuccess: () => invalidateMissedQueries(queryClient),
    ...options,
  });
}

export function useDeleteMissedTask(
  options?: UseMutationOptions<void, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMissedTask,
    onSuccess: () => invalidateMissedQueries(queryClient),
    ...options,
  });
}
