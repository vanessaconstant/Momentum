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
  createPlanDraft,
  getDraftEntities,
  getPlanDraftById,
  listPlanDrafts,
  restorePlanDraft,
  softDeletePlanDraft,
  updatePlanDraft,
  type DraftEntitiesBundle,
  type PlanDraftListOptions,
} from '@/services/drafts.service';
import type { CreatePlanDraftInput, UpdatePlanDraftInput } from '@/schemas';
import type { PlanDraft } from '@/types/entities';

export function usePlanDrafts(
  options: PlanDraftListOptions = {},
  queryOptions?: Omit<UseQueryOptions<PlanDraft[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.drafts.list(options),
    queryFn: () => listPlanDrafts(options),
    ...queryOptions,
  });
}

export function usePlanDraft(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<PlanDraft, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.drafts.detail(id ?? ''),
    queryFn: () => getPlanDraftById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useDraftEntities(
  draftId: string | undefined,
  queryOptions?: Omit<UseQueryOptions<DraftEntitiesBundle, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.drafts.entities(draftId ?? ''),
    queryFn: () => getDraftEntities(draftId!),
    enabled: Boolean(draftId),
    ...queryOptions,
  });
}

export function useCreatePlanDraft(
  options?: UseMutationOptions<PlanDraft, ServiceError, CreatePlanDraftInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPlanDraft,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.all });
    },
    ...options,
  });
}

export function useUpdatePlanDraft(
  options?: UseMutationOptions<
    PlanDraft,
    ServiceError,
    { id: string; input: UpdatePlanDraftInput }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updatePlanDraft(id, input),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.lists() });
    },
    ...options,
  });
}

export function useDeletePlanDraft(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeletePlanDraft,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.all });
    },
    ...options,
  });
}

export function useRestorePlanDraft(
  options?: UseMutationOptions<PlanDraft, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restorePlanDraft,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.all });
    },
    ...options,
  });
}
