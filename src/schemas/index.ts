import { z } from 'zod';

import { habitFrequencyConfigSchema } from '@/schemas/completions';
import { missedResolutionSchema, missedStatusSchema } from '@/schemas/missedTasks';

export const goalStatusSchema = z.enum(['active', 'paused', 'completed', 'archived']);
export const projectStatusSchema = z.enum(['active', 'paused', 'completed', 'archived']);
export const milestoneTypeSchema = z.enum([
  'checkbox',
  'number',
  'money',
  'weight',
  'percentage',
  'date',
  'count',
]);
export const milestoneStatusSchema = z.enum(['not_started', 'in_progress', 'completed', 'skipped']);
export const taskStatusSchema = z.enum([
  'inbox',
  'scheduled',
  'in_progress',
  'completed',
  'moved',
  'removed',
  'later',
  'backlog',
]);
export const taskPrioritySchema = z.enum(['low', 'medium', 'high']);
export const habitFrequencySchema = z.enum(['daily', 'weekly', 'custom']);
export const calendarEventTypeSchema = z.enum(['task', 'habit', 'routine', 'event']);
export const noteVisibilitySchema = z.enum(['private']);
export const activityTypeSchema = z.enum([
  'created',
  'updated',
  'completed',
  'moved',
  'rescheduled',
  'deleted',
  'restored',
  'milestone_updated',
  'plan_approved',
]);
export const planDraftStatusSchema = z.enum([
  'draft',
  'reviewing',
  'approved',
  'rejected',
  'archived',
]);

export const draftRowStatusSchema = z.string().default('draft');

export const positiveIntSchema = z.number().int().positive();
export const nonNegativeIntSchema = z.number().int().nonnegative();

// Goals
export const createGoalSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  status: goalStatusSchema.default('active'),
  sort_order: z.number().int().default(0),
  completed_at: z.string().datetime().nullable().optional(),
});

export const updateGoalSchema = createGoalSchema.partial();

export const goalReadSchema = createGoalSchema.extend({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  created_at: z.string(),
  updated_at: z.string(),
  deleted_at: z.string().nullable(),
});

// Projects
export const createProjectSchema = z.object({
  goal_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  status: projectStatusSchema.default('active'),
  sort_order: z.number().int().default(0),
  completed_at: z.string().datetime().nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

// Milestones
export const createMilestoneSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  milestone_type: milestoneTypeSchema.default('checkbox'),
  status: milestoneStatusSchema.default('not_started'),
  start_value: z.number().nullable().optional(),
  current_value: z.number().nullable().optional(),
  target_value: z.number().nullable().optional(),
  unit: z.string().trim().nullable().optional(),
  weight: z.number().positive().default(1),
  due_date: z.string().date().nullable().optional(),
  completed_at: z.string().datetime().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const updateMilestoneSchema = createMilestoneSchema.partial();

// Tasks
export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  status: taskStatusSchema.default('inbox'),
  priority: taskPrioritySchema.default('medium'),
  goal_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
  estimated_minutes: positiveIntSchema.nullable().optional(),
  scheduled_for: z.string().date().nullable().optional(),
  scheduled_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).nullable().optional(),
  due_at: z.string().datetime().nullable().optional(),
  completed_at: z.string().datetime().nullable().optional(),
  moved_from_date: z.string().date().nullable().optional(),
  missed_at: z.string().datetime().nullable().optional(),
  missed_status: missedStatusSchema.nullable().optional(),
  missed_resolved_at: z.string().datetime().nullable().optional(),
  missed_resolution: missedResolutionSchema.nullable().optional(),
  category: z.string().trim().nullable().optional(),
  icon_key: z.string().trim().nullable().optional(),
  icon_color: z.string().trim().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const updateTaskSchema = createTaskSchema.partial();

// Habits
export const createHabitSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  frequency: habitFrequencySchema.default('daily'),
  frequency_config: habitFrequencyConfigSchema.nullable().optional(),
  goal_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  current_streak: nonNegativeIntSchema.default(0),
  best_streak: nonNegativeIntSchema.default(0),
  sort_order: z.number().int().default(0),
});

export const updateHabitSchema = createHabitSchema.partial();

// Routines
export const createRoutineSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const updateRoutineSchema = createRoutineSchema.partial();

export const createRoutineStepSchema = z.object({
  routine_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const updateRoutineStepSchema = createRoutineStepSchema.partial();

// Calendar events
export const createCalendarEventSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  notes: z.string().trim().nullable().optional(),
  event_type: calendarEventTypeSchema.default('event'),
  start_at: z.string().datetime(),
  end_at: z.string().datetime().nullable().optional(),
  all_day: z.boolean().default(false),
  task_id: z.string().uuid().nullable().optional(),
  habit_id: z.string().uuid().nullable().optional(),
  routine_id: z.string().uuid().nullable().optional(),
  moved_from_start_at: z.string().datetime().nullable().optional(),
  moved_from_end_at: z.string().datetime().nullable().optional(),
  rescheduled_at: z.string().datetime().nullable().optional(),
});

export const updateCalendarEventSchema = createCalendarEventSchema.partial();

// Notes
export const createNoteSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  body: z.string().trim().nullable().optional(),
  visibility: noteVisibilitySchema.default('private'),
  goal_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
  task_id: z.string().uuid().nullable().optional(),
  habit_id: z.string().uuid().nullable().optional(),
  routine_id: z.string().uuid().nullable().optional(),
});

export const updateNoteSchema = createNoteSchema.partial();

// File assets
export const createFileAssetSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  storage_path: z.string().trim().min(1, 'Storage path is required'),
  mime_type: z.string().trim().nullable().optional(),
  size_bytes: nonNegativeIntSchema.nullable().optional(),
  goal_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  milestone_id: z.string().uuid().nullable().optional(),
  task_id: z.string().uuid().nullable().optional(),
  note_id: z.string().uuid().nullable().optional(),
});

export const updateFileAssetSchema = createFileAssetSchema.partial();

// Activity log
export const createActivityLogSchema = z.object({
  activity_type: activityTypeSchema,
  resource_type: z.string().trim().min(1),
  resource_id: z.string().uuid().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  metadata: z.record(z.unknown()).default({}),
});

// Plan drafts
export const createPlanDraftSchema = z.object({
  dream_text: z.string().trim().min(1, 'Dream text is required'),
  dream_category: z.string().trim().nullable().optional(),
  status: planDraftStatusSchema.default('draft'),
  current_step: z.string().trim().nullable().optional(),
  raw_discovery_answers: z.record(z.unknown()).nullable().optional(),
  raw_ai_payload: z.record(z.unknown()).nullable().optional(),
});

export const updatePlanDraftSchema = createPlanDraftSchema.partial().extend({
  approved_at: z.string().datetime().nullable().optional(),
});

const draftBaseSchema = z.object({
  temp_id: z.string().trim().min(1, 'temp_id is required'),
  parent_temp_id: z.string().trim().nullable().optional(),
  sort_order: z.number().int().default(0),
  ai_generated: z.boolean().default(true),
  user_edited: z.boolean().default(false),
  status: draftRowStatusSchema,
  raw_ai_payload: z.record(z.unknown()).nullable().optional(),
});

export const createDraftGoalSchema = draftBaseSchema.extend({
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  proposed_status: goalStatusSchema.default('active'),
});

export const updateDraftGoalSchema = createDraftGoalSchema.partial();

export const createDraftProjectSchema = draftBaseSchema.extend({
  parent_temp_id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  proposed_status: projectStatusSchema.default('active'),
});

export const updateDraftProjectSchema = createDraftProjectSchema.partial();

export const createDraftMilestoneSchema = draftBaseSchema.extend({
  parent_temp_id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  milestone_type: milestoneTypeSchema.default('checkbox'),
  proposed_status: milestoneStatusSchema.default('not_started'),
  start_value: z.number().nullable().optional(),
  current_value: z.number().nullable().optional(),
  target_value: z.number().nullable().optional(),
  unit: z.string().trim().nullable().optional(),
  weight: z.number().positive().default(1),
  due_date: z.string().date().nullable().optional(),
});

export const updateDraftMilestoneSchema = createDraftMilestoneSchema.partial();

export const createDraftTaskSchema = draftBaseSchema.extend({
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  proposed_status: taskStatusSchema.default('inbox'),
  priority: taskPrioritySchema.default('medium'),
  goal_temp_id: z.string().trim().nullable().optional(),
  project_temp_id: z.string().trim().nullable().optional(),
  milestone_temp_id: z.string().trim().nullable().optional(),
  estimated_minutes: positiveIntSchema.nullable().optional(),
  scheduled_for: z.string().date().nullable().optional(),
  due_at: z.string().datetime().nullable().optional(),
});

export const updateDraftTaskSchema = createDraftTaskSchema.partial();

export const createDraftHabitSchema = draftBaseSchema.extend({
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  frequency: habitFrequencySchema.default('daily'),
  goal_temp_id: z.string().trim().nullable().optional(),
  project_temp_id: z.string().trim().nullable().optional(),
});

export const updateDraftHabitSchema = createDraftHabitSchema.partial();

export const createDraftRoutineSchema = draftBaseSchema.extend({
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
});

export const updateDraftRoutineSchema = createDraftRoutineSchema.partial();

export const createDraftRoutineStepSchema = draftBaseSchema.extend({
  parent_temp_id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
});

export const updateDraftRoutineStepSchema = createDraftRoutineStepSchema.partial();

export const createDraftCalendarEventSchema = draftBaseSchema.extend({
  title: z.string().trim().min(1),
  notes: z.string().trim().nullable().optional(),
  event_type: calendarEventTypeSchema.default('event'),
  start_at: z.string().datetime(),
  end_at: z.string().datetime().nullable().optional(),
  all_day: z.boolean().default(false),
  task_temp_id: z.string().trim().nullable().optional(),
  habit_temp_id: z.string().trim().nullable().optional(),
  routine_temp_id: z.string().trim().nullable().optional(),
});

export const updateDraftCalendarEventSchema = createDraftCalendarEventSchema.partial();

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;
export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateHabitInput = z.input<typeof createHabitSchema>;
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;
export type CreateRoutineInput = z.infer<typeof createRoutineSchema>;
export type UpdateRoutineInput = z.infer<typeof updateRoutineSchema>;
export type CreateRoutineStepInput = z.infer<typeof createRoutineStepSchema>;
export type UpdateRoutineStepInput = z.infer<typeof updateRoutineStepSchema>;
export type CreateCalendarEventInput = z.infer<typeof createCalendarEventSchema>;
export type UpdateCalendarEventInput = z.infer<typeof updateCalendarEventSchema>;
export type CreateNoteInput = z.infer<typeof createNoteSchema>;
export type UpdateNoteInput = z.infer<typeof updateNoteSchema>;
export type CreateFileAssetInput = z.infer<typeof createFileAssetSchema>;
export type UpdateFileAssetInput = z.infer<typeof updateFileAssetSchema>;
export type CreateActivityLogInput = z.infer<typeof createActivityLogSchema>;
export type CreatePlanDraftInput = z.infer<typeof createPlanDraftSchema>;
export type UpdatePlanDraftInput = z.infer<typeof updatePlanDraftSchema>;
export type CreateDraftGoalInput = z.infer<typeof createDraftGoalSchema>;
export type UpdateDraftGoalInput = z.infer<typeof updateDraftGoalSchema>;
export type CreateDraftProjectInput = z.infer<typeof createDraftProjectSchema>;
export type UpdateDraftProjectInput = z.infer<typeof updateDraftProjectSchema>;
export type CreateDraftMilestoneInput = z.infer<typeof createDraftMilestoneSchema>;
export type UpdateDraftMilestoneInput = z.infer<typeof updateDraftMilestoneSchema>;
export type CreateDraftTaskInput = z.infer<typeof createDraftTaskSchema>;
export type UpdateDraftTaskInput = z.infer<typeof updateDraftTaskSchema>;
export type CreateDraftHabitInput = z.infer<typeof createDraftHabitSchema>;
export type UpdateDraftHabitInput = z.infer<typeof updateDraftHabitSchema>;
export type CreateDraftRoutineInput = z.infer<typeof createDraftRoutineSchema>;
export type UpdateDraftRoutineInput = z.infer<typeof updateDraftRoutineSchema>;
export type CreateDraftRoutineStepInput = z.infer<typeof createDraftRoutineStepSchema>;
export type UpdateDraftRoutineStepInput = z.infer<typeof updateDraftRoutineStepSchema>;
export type CreateDraftCalendarEventInput = z.infer<typeof createDraftCalendarEventSchema>;
export type UpdateDraftCalendarEventInput = z.infer<typeof updateDraftCalendarEventSchema>;
