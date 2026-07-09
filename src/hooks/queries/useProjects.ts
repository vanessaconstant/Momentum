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
  createProject,
  getProjectById,
  listProjects,
  restoreProject,
  softDeleteProject,
  updateProject,
  type ProjectListOptions,
} from '@/services/projects.service';
import type { CreateProjectInput, UpdateProjectInput } from '@/schemas';
import type { Project } from '@/types/entities';

export function useProjects(
  options: ProjectListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Project[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.projects.list(options),
    queryFn: () => listProjects(options),
    ...queryOptions,
  });
}

export function useProject(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Project, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.projects.detail(id ?? ''),
    queryFn: () => getProjectById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateProject(
  options?: UseMutationOptions<Project, ServiceError, CreateProjectInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
    ...options,
  });
}

export function useUpdateProject(
  options?: UseMutationOptions<
    Project,
    ServiceError,
    { id: string; input: UpdateProjectInput }
  >,
) {
  const queryClient = useQueryClient();
  const { onSuccess, ...rest } = options ?? {};
  return useMutation({
    ...rest,
    mutationFn: ({ id, input }) => updateProject(id, input),
    onSuccess: (data, variables, context, mutation) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.lists() });
      onSuccess?.(data, variables, context, mutation);
    },
  });
}

export function useDeleteProject(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
    ...options,
  });
}

export function useRestoreProject(options?: UseMutationOptions<Project, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    },
    ...options,
  });
}
