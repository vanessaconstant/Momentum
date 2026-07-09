import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

import { queryKeys } from '@/lib/queryKeys';
import { ServiceError } from '@/lib/serviceUtils';
import { getTodayScreenData } from '@/services/today.service';
import type { TodayScreenData } from '@/types/today';

export function useTodayScreen(
  queryOptions?: Omit<UseQueryOptions<TodayScreenData, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.today.screen(),
    queryFn: getTodayScreenData,
    ...queryOptions,
  });
}
