import { useMutation, useQueryClient, type UseMutationOptions } from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import { PlanApprovalError, approvePlanDraft } from '@/services/planApproval.service';
import type { PlanApprovalSuccess } from '@/schemas/planApproval';

export function useApprovePlan(
  options?: UseMutationOptions<PlanApprovalSuccess, PlanApprovalError, string>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approvePlanDraft,
    onSuccess: (_data, draftId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.detail(draftId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.entities(draftId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.drafts.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
    },
    ...options,
  });
}
