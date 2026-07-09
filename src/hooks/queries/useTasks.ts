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
  createTask,
  getTaskById,
  listTasks,
  restoreTask,
  softDeleteTask,
  updateTask,
  type TaskListOptions,
} from '@/services/tasks.service';
import type { CreateTaskInput, UpdateTaskInput } from '@/schemas';
import type { Task } from '@/types/entities';

export function useTasks(
  options: TaskListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Task[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.tasks.list(options),
    queryFn: () => listTasks(options),
    ...queryOptions,
  });
}

export function useTask(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Task, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.tasks.detail(id ?? ''),
    queryFn: () => getTaskById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateTask(
  options?: UseMutationOptions<Task, ServiceError, CreateTaskInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

export function useUpdateTask(
  options?: UseMutationOptions<Task, ServiceError, { id: string; input: UpdateTaskInput }>,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = options ?? {};
  return useMutation({
    ...rest,
    mutationFn: ({ id, input }) => updateTask(id, input),
    onSuccess: (data, variables, context, mutation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.lists() });
      onSuccess?.(data, variables, context, mutation);
    },
  });
}

export function useDeleteTask(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}

export function useRestoreTask(options?: UseMutationOptions<Task, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
    ...options,
  });
}
