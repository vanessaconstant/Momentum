import { z } from 'zod';

export const missedStatusSchema = z.enum(['unresolved', 'resolved']);
export const missedResolutionSchema = z.enum([
  'completed',
  'rescheduled',
  'moved_to_later',
  'moved_to_backlog',
  'deleted',
  'dismissed',
]);

export const rescheduleMissedTaskSchema = z.object({
  scheduled_for: z.string().date(),
  scheduled_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable().optional(),
});

export type RescheduleMissedTaskInput = z.infer<typeof rescheduleMissedTaskSchema>;
