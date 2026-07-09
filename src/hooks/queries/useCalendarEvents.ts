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
  createCalendarEvent,
  getCalendarEventById,
  listCalendarEvents,
  restoreCalendarEvent,
  softDeleteCalendarEvent,
  updateCalendarEvent,
  type CalendarEventListOptions,
} from '@/services/calendarEvents.service';
import type { CreateCalendarEventInput, UpdateCalendarEventInput } from '@/schemas';
import type { CalendarEvent } from '@/types/entities';

export function useCalendarEvents(
  options: CalendarEventListOptions = {},
  queryOptions?: Omit<UseQueryOptions<CalendarEvent[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.calendarEvents.list(options),
    queryFn: () => listCalendarEvents(options),
    ...queryOptions,
  });
}

export function useCalendarEvent(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<CalendarEvent, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.calendarEvents.detail(id ?? ''),
    queryFn: () => getCalendarEventById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateCalendarEvent(
  options?: UseMutationOptions<CalendarEvent, ServiceError, CreateCalendarEventInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
    },
    ...options,
  });
}

export function useUpdateCalendarEvent(
  options?: UseMutationOptions<
    CalendarEvent,
    ServiceError,
    { id: string; input: UpdateCalendarEventInput }
  >,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updateCalendarEvent(id, input),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.lists() });
    },
    ...options,
  });
}

export function useDeleteCalendarEvent(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
    },
    ...options,
  });
}

export function useRestoreCalendarEvent(
  options?: UseMutationOptions<CalendarEvent, ServiceError, string>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreCalendarEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.calendarEvents.all });
    },
    ...options,
  });
}
