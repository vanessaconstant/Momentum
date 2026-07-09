import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { startOfLocalDay } from '@/lib/dateUtils';
import { queryKeys } from '@/lib/queryKeys';
import { ServiceError } from '@/lib/serviceUtils';
import {
  getRoutineProgressForDate,
  listRoutineStepCompletions,
  toggleRoutineStepCompletion,
  type RoutineStepCompletion,
} from '@/services/routineCompletions.service';

function todayKey() {
  return startOfLocalDay().toISOString().slice(0, 10);
}

export function useRoutineCompletions(
  routineId: string | undefined,
  completedOn?: string,
  queryOptions?: Omit<UseQueryOptions<RoutineStepCompletion[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  const dateKey = completedOn ?? todayKey();
  return useQuery({
    queryKey: queryKeys.routines.completions(routineId ?? '', dateKey),
    queryFn: () => listRoutineStepCompletions(routineId!, dateKey),
    enabled: Boolean(routineId),
    ...queryOptions,
  });
}

export function useRoutineProgress(
  routineId: string | undefined,
  completedOn?: string,
  queryOptions?: Omit<
    UseQueryOptions<
      Awaited<ReturnType<typeof getRoutineProgressForDate>>,
      ServiceError
    >,
    'queryKey' | 'queryFn'
  >,
) {
  const dateKey = completedOn ?? todayKey();
  return useQuery({
    queryKey: [...queryKeys.routines.completions(routineId ?? '', dateKey), 'progress'],
    queryFn: () => getRoutineProgressForDate(routineId!, dateKey),
    enabled: Boolean(routineId),
    ...queryOptions,
  });
}

export function useToggleRoutineStep(
  options?: UseMutationOptions<
    boolean,
    ServiceError,
    { routineId: string; routineStepId: string; completedOn?: string }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ routineId, routineStepId, completedOn }) =>
      toggleRoutineStepCompletion(routineId, routineStepId, completedOn),
    onSuccess: (_data, { routineId, completedOn }) => {
      const dateKey = completedOn ?? todayKey();
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.completions(routineId, dateKey) });
      queryClient.invalidateQueries({ queryKey: queryKeys.routines.steps(routineId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.today.all });
    },
    ...options,
  });
}
