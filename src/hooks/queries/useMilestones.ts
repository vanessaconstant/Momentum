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
  createMilestone,
  getMilestoneById,
  listMilestones,
  restoreMilestone,
  softDeleteMilestone,
  updateMilestone,
  type MilestoneListOptions,
} from '@/services/milestones.service';
import type { CreateMilestoneInput, UpdateMilestoneInput } from '@/schemas';
import type { Milestone } from '@/types/entities';

export function useMilestones(
  options: MilestoneListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Milestone[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.milestones.list(options),
    queryFn: () => listMilestones(options),
    ...queryOptions,
  });
}

export function useMilestone(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Milestone, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.milestones.detail(id ?? ''),
    queryFn: () => getMilestoneById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateMilestone(
  options?: UseMutationOptions<Milestone, ServiceError, CreateMilestoneInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMilestone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.milestones.all });
    },
    ...options,
  });
}

export function useUpdateMilestone(
  options?: UseMutationOptions<
    Milestone,
    ServiceError,
    { id: string; input: UpdateMilestoneInput }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updateMilestone(id, input),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.milestones.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.milestones.lists() });
    },
    ...options,
  });
}

export function useDeleteMilestone(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteMilestone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.milestones.all });
    },
    ...options,
  });
}

export function useRestoreMilestone(
  options?: UseMutationOptions<Milestone, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreMilestone,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.milestones.all });
    },
    ...options,
  });
}
