import { z } from 'zod';

export const habitFrequencyConfigSchema = z.object({
  days_of_week: z.array(z.number().int().min(0).max(6)).optional(),
  interval_days: z.number().int().positive().optional(),
  skipped_dates: z.array(z.string().date()).optional(),
  daily_target: z.number().int().positive().optional(),
  unit: z.string().trim().optional(),
});

export const completeHabitSchema = z.object({
  completed_on: z.string().date().optional(),
  notes: z.string().trim().nullable().optional(),
});

export const completeRoutineStepSchema = z.object({
  routine_id: z.string().uuid(),
  routine_step_id: z.string().uuid(),
  completed_on: z.string().date().optional(),
});

export type CompleteHabitInput = z.infer<typeof completeHabitSchema>;
export type CompleteRoutineStepInput = z.infer<typeof completeRoutineStepSchema>;
