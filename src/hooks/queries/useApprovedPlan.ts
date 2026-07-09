import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import { ServiceError } from '@/lib/serviceUtils';
import {
  getApprovedPlanSummary,
  getFirstProjectIdForGoal,
  getFirstStepDetails,
  type ApprovedPlanSummary,
  type ApprovedPlanSummaryOptions,
  type FirstStepDetails,
} from '@/services/approvedPlan.service';

export function useApprovedPlanSummary(
  options: ApprovedPlanSummaryOptions | undefined,
  queryOptions?: Omit<UseQueryOptions<ApprovedPlanSummary, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.approvedPlan.summary(options ?? { goalId: '' }),
    queryFn: () => getApprovedPlanSummary(options!),
    enabled: Boolean(options?.goalId),
    ...queryOptions,
  });
}

export function useFirstStepDetails(
  goalId: string | undefined,
  draftId?: string,
  queryOptions?: Omit<UseQueryOptions<FirstStepDetails, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.approvedPlan.firstStep(goalId ?? '', draftId),
    queryFn: () => getFirstStepDetails(goalId!, draftId),
    enabled: Boolean(goalId),
    ...queryOptions,
  });
}

export function useFirstProjectId(
  goalId: string | undefined,
  queryOptions?: Omit<UseQueryOptions<string | null, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.approvedPlan.firstProject(goalId ?? ''),
    queryFn: () => getFirstProjectIdForGoal(goalId!),
    enabled: Boolean(goalId),
    ...queryOptions,
  });
}
