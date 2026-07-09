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
  createNote,
  getNoteById,
  listNotes,
  restoreNote,
  softDeleteNote,
  updateNote,
  type NoteListOptions,
} from '@/services/notes.service';
import type { CreateNoteInput, UpdateNoteInput } from '@/schemas';
import type { Note } from '@/types/entities';

export function useNotes(
  options: NoteListOptions = {},
  queryOptions?: Omit<UseQueryOptions<Note[], ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.notes.list(options),
    queryFn: () => listNotes(options),
    ...queryOptions,
  });
}

export function useNote(
  id: string | undefined,
  queryOptions?: Omit<UseQueryOptions<Note, ServiceError>, 'queryKey' | 'queryFn'>,
) {
  return useQuery({
    queryKey: queryKeys.notes.detail(id ?? ''),
    queryFn: () => getNoteById(id!),
    enabled: Boolean(id),
    ...queryOptions,
  });
}

export function useCreateNote(
  options?: UseMutationOptions<Note, ServiceError, CreateNoteInput>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
    ...options,
  });
}

export function useUpdateNote(
  options?: UseMutationOptions<Note, ServiceError, { id: string; input: UpdateNoteInput }>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }) => updateNote(id, input),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.lists() });
    },
    ...options,
  });
}

export function useDeleteNote(options?: UseMutationOptions<void, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: softDeleteNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
    ...options,
  });
}

export function useRestoreNote(options?: UseMutationOptions<Note, ServiceError, string>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreNote,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notes.all });
    },
    ...options,
  });
}
