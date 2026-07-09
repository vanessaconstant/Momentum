import { z } from 'zod';

import {
  calendarEventTypeSchema,
  habitFrequencySchema,
  milestoneTypeSchema,
} from '@/schemas/index';

const aiEntityBaseSchema = z.object({
  temp_id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  sort_order: z.number().int().nonnegative().default(0),
  ai_generated: z.literal(true).default(true),
});

export const aiPlanGoalSchema = aiEntityBaseSchema;

export const aiPlanProjectSchema = aiEntityBaseSchema.extend({
  goal_temp_id: z.string().trim().min(1),
});

export const aiPlanMilestoneSchema = aiEntityBaseSchema.extend({
  project_temp_id: z.string().trim().min(1),
  milestone_type: milestoneTypeSchema.default('checkbox'),
  target_value: z.number().nullable().optional(),
  unit: z.string().trim().nullable().optional(),
  weight: z.number().positive().default(1),
  due_date: z.string().date().nullable().optional(),
});

export const aiPlanTaskSchema = aiEntityBaseSchema.extend({
  goal_temp_id: z.string().trim().min(1).nullable().optional(),
  project_temp_id: z.string().trim().min(1).nullable().optional(),
  milestone_temp_id: z.string().trim().min(1).nullable().optional(),
  estimated_minutes: z.number().int().positive().nullable().optional(),
  scheduled_for: z.string().date().nullable().optional(),
});

export const aiPlanHabitSchema = aiEntityBaseSchema.extend({
  goal_temp_id: z.string().trim().min(1).nullable().optional(),
  project_temp_id: z.string().trim().min(1).nullable().optional(),
  frequency: habitFrequencySchema.default('daily'),
});

export const aiPlanRoutineSchema = aiEntityBaseSchema;

export const aiPlanRoutineStepSchema = aiEntityBaseSchema.extend({
  routine_temp_id: z.string().trim().min(1),
});

export const aiPlanCalendarEventSchema = aiEntityBaseSchema.extend({
  event_type: calendarEventTypeSchema,
  start_at: z.string().datetime(),
  end_at: z.string().datetime().nullable().optional(),
  all_day: z.boolean().default(false),
  task_temp_id: z.string().trim().min(1).nullable().optional(),
  habit_temp_id: z.string().trim().min(1).nullable().optional(),
  routine_temp_id: z.string().trim().min(1).nullable().optional(),
  notes: z.string().trim().nullable().optional(),
});

export const aiPlanResponseSchema = z
  .object({
    goal: aiPlanGoalSchema,
    projects: z.array(aiPlanProjectSchema).min(1),
    milestones: z.array(aiPlanMilestoneSchema).min(1),
    tasks: z.array(aiPlanTaskSchema).default([]),
    habits: z.array(aiPlanHabitSchema).default([]),
    routines: z.array(aiPlanRoutineSchema).default([]),
    routine_steps: z.array(aiPlanRoutineStepSchema).default([]),
    first_week_calendar_events: z.array(aiPlanCalendarEventSchema).default([]),
  })
  .superRefine((plan, ctx) => {
    const tempIds = new Set<string>([plan.goal.temp_id]);

    const requireUnique = (id: string, path: (string | number)[]) => {
      if (tempIds.has(id)) {
        ctx.addIssue({ code: 'custom', message: `Duplicate temp_id: ${id}`, path });
        return;
      }
      tempIds.add(id);
    };

    const hasTempId = (id: string | null | undefined) =>
      id != null && id !== '' && tempIds.has(id);

    plan.projects.forEach((project, index) => {
      requireUnique(project.temp_id, ['projects', index, 'temp_id']);
      if (project.goal_temp_id !== plan.goal.temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'project.goal_temp_id must reference goal.temp_id',
          path: ['projects', index, 'goal_temp_id'],
        });
      }
    });

    const projectIds = new Set(plan.projects.map((p) => p.temp_id));

    plan.milestones.forEach((milestone, index) => {
      requireUnique(milestone.temp_id, ['milestones', index, 'temp_id']);
      if (!projectIds.has(milestone.project_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'milestone.project_temp_id must reference a project temp_id',
          path: ['milestones', index, 'project_temp_id'],
        });
      }
    });

    const milestoneIds = new Set(plan.milestones.map((m) => m.temp_id));

    plan.tasks.forEach((task, index) => {
      requireUnique(task.temp_id, ['tasks', index, 'temp_id']);
      if (task.goal_temp_id && task.goal_temp_id !== plan.goal.temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'task.goal_temp_id must reference goal.temp_id',
          path: ['tasks', index, 'goal_temp_id'],
        });
      }
      if (task.project_temp_id && !projectIds.has(task.project_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'task.project_temp_id must reference a project temp_id',
          path: ['tasks', index, 'project_temp_id'],
        });
      }
      if (task.milestone_temp_id && !milestoneIds.has(task.milestone_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'task.milestone_temp_id must reference a milestone temp_id',
          path: ['tasks', index, 'milestone_temp_id'],
        });
      }
    });

    plan.habits.forEach((habit, index) => {
      requireUnique(habit.temp_id, ['habits', index, 'temp_id']);
      if (habit.goal_temp_id && habit.goal_temp_id !== plan.goal.temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'habit.goal_temp_id must reference goal.temp_id',
          path: ['habits', index, 'goal_temp_id'],
        });
      }
      if (habit.project_temp_id && !projectIds.has(habit.project_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'habit.project_temp_id must reference a project temp_id',
          path: ['habits', index, 'project_temp_id'],
        });
      }
    });

    const routineIds = new Set<string>();
    plan.routines.forEach((routine, index) => {
      requireUnique(routine.temp_id, ['routines', index, 'temp_id']);
      routineIds.add(routine.temp_id);
    });

    plan.routine_steps.forEach((step, index) => {
      requireUnique(step.temp_id, ['routine_steps', index, 'temp_id']);
      if (!routineIds.has(step.routine_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'routine_step.routine_temp_id must reference a routine temp_id',
          path: ['routine_steps', index, 'routine_temp_id'],
        });
      }
    });

    const taskIds = new Set(plan.tasks.map((t) => t.temp_id));
    const habitIds = new Set(plan.habits.map((h) => h.temp_id));

    plan.first_week_calendar_events.forEach((event, index) => {
      requireUnique(event.temp_id, ['first_week_calendar_events', index, 'temp_id']);

      const refs = [event.task_temp_id, event.habit_temp_id, event.routine_temp_id].filter(
        Boolean,
      );
      if (refs.length > 1) {
        ctx.addIssue({
          code: 'custom',
          message: 'calendar event can reference at most one of task, habit, routine',
          path: ['first_week_calendar_events', index],
        });
      }

      if (event.event_type === 'task' && !event.task_temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'task event requires task_temp_id',
          path: ['first_week_calendar_events', index, 'task_temp_id'],
        });
      }
      if (event.event_type === 'habit' && !event.habit_temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'habit event requires habit_temp_id',
          path: ['first_week_calendar_events', index, 'habit_temp_id'],
        });
      }
      if (event.event_type === 'routine' && !event.routine_temp_id) {
        ctx.addIssue({
          code: 'custom',
          message: 'routine event requires routine_temp_id',
          path: ['first_week_calendar_events', index, 'routine_temp_id'],
        });
      }
      if (event.task_temp_id && !taskIds.has(event.task_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'task_temp_id must reference a task temp_id',
          path: ['first_week_calendar_events', index, 'task_temp_id'],
        });
      }
      if (event.habit_temp_id && !habitIds.has(event.habit_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'habit_temp_id must reference a habit temp_id',
          path: ['first_week_calendar_events', index, 'habit_temp_id'],
        });
      }
      if (event.routine_temp_id && !routineIds.has(event.routine_temp_id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'routine_temp_id must reference a routine temp_id',
          path: ['first_week_calendar_events', index, 'routine_temp_id'],
        });
      }

      void hasTempId;
    });
  });

export type AiPlanResponse = z.infer<typeof aiPlanResponseSchema>;

export function validateAiPlanResponse(data: unknown): AiPlanResponse {
  return aiPlanResponseSchema.parse(data);
}
