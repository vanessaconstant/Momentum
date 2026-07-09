import { ZodError } from 'zod';

import {
  DREAM_CURRENT_STEP_PLAN_BUILDING,
  DREAM_CURRENT_STEP_REVIEW_READY,
} from '@/features/dream/constants';
import { fromPostgrestError, getCurrentUserId, ServiceError, toJson } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { aiPlanResponseSchema, type AiPlanResponse } from '@/schemas/aiPlan';
import {
  createDraftCalendarEventSchema,
  createDraftGoalSchema,
  createDraftHabitSchema,
  createDraftMilestoneSchema,
  createDraftProjectSchema,
  createDraftRoutineSchema,
  createDraftRoutineStepSchema,
  createDraftTaskSchema,
} from '@/schemas';
import {
  createDraftCalendarEvent,
  createDraftGoal,
  createDraftHabit,
  createDraftMilestone,
  createDraftProject,
  createDraftRoutine,
  createDraftRoutineStep,
  createDraftTask,
  getDraftEntities,
  getPlanDraftById,
} from '@/services/drafts.service';

export class PlanGenerationError extends ServiceError {
  constructor(message: string, code = 'PLAN_GENERATION_FAILED') {
    super(message, code);
    this.name = 'PlanGenerationError';
  }
}

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) {
    return 'The generated plan did not match the expected structure. Please try again.';
  }
  const path = issue.path.length ? ` (${issue.path.join('.')})` : '';
  return `We couldn't validate the generated plan${path}: ${issue.message}`;
}

export function parseAiPlanResponse(data: unknown): AiPlanResponse {
  const result = aiPlanResponseSchema.safeParse(data);
  if (!result.success) {
    throw new PlanGenerationError(formatZodError(result.error), 'VALIDATION_FAILED');
  }
  return result.data;
}

async function clearDraftPlanEntities(draftId: string): Promise<void> {
  const userId = await getCurrentUserId();
  const deletedAt = new Date().toISOString();
  const tables = [
    'draft_calendar_events',
    'draft_routine_steps',
    'draft_routines',
    'draft_habits',
    'draft_tasks',
    'draft_milestones',
    'draft_projects',
    'draft_goals',
  ] as const;

  const results = await Promise.all(
    tables.map((table) =>
      supabase
        .from(table)
        .update({ deleted_at: deletedAt })
        .eq('draft_id', draftId)
        .eq('user_id', userId)
        .is('deleted_at', null),
    ),
  );

  for (const result of results) {
    if (result.error) throw fromPostgrestError(result.error);
  }
}

async function saveAiPlanToDraft(draftId: string, plan: AiPlanResponse): Promise<void> {
  const goalPayload = createDraftGoalSchema.parse({
    temp_id: plan.goal.temp_id,
    title: plan.goal.title,
    description: plan.goal.description ?? null,
    sort_order: plan.goal.sort_order,
    ai_generated: plan.goal.ai_generated,
    status: 'draft',
    proposed_status: 'active',
  });

  await createDraftGoal(draftId, goalPayload);

  for (const project of plan.projects) {
    await createDraftProject(
      draftId,
      createDraftProjectSchema.parse({
        temp_id: project.temp_id,
        parent_temp_id: project.goal_temp_id,
        title: project.title,
        description: project.description ?? null,
        sort_order: project.sort_order,
        ai_generated: project.ai_generated,
        status: 'draft',
        proposed_status: 'active',
      }),
    );
  }

  for (const milestone of plan.milestones) {
    await createDraftMilestone(
      draftId,
      createDraftMilestoneSchema.parse({
        temp_id: milestone.temp_id,
        parent_temp_id: milestone.project_temp_id,
        title: milestone.title,
        description: milestone.description ?? null,
        milestone_type: milestone.milestone_type,
        target_value: milestone.target_value ?? null,
        unit: milestone.unit ?? null,
        weight: milestone.weight ?? 1,
        due_date: milestone.due_date ?? null,
        sort_order: milestone.sort_order,
        ai_generated: milestone.ai_generated,
        status: 'draft',
        proposed_status: 'not_started',
      }),
    );
  }

  for (const task of plan.tasks) {
    await createDraftTask(
      draftId,
      createDraftTaskSchema.parse({
        temp_id: task.temp_id,
        title: task.title,
        description: task.description ?? null,
        goal_temp_id: task.goal_temp_id ?? null,
        project_temp_id: task.project_temp_id ?? null,
        milestone_temp_id: task.milestone_temp_id ?? null,
        estimated_minutes: task.estimated_minutes ?? null,
        scheduled_for: task.scheduled_for ?? null,
        sort_order: task.sort_order,
        ai_generated: task.ai_generated,
        status: 'draft',
        proposed_status: 'inbox',
      }),
    );
  }

  for (const habit of plan.habits) {
    await createDraftHabit(
      draftId,
      createDraftHabitSchema.parse({
        temp_id: habit.temp_id,
        title: habit.title,
        description: habit.description ?? null,
        goal_temp_id: habit.goal_temp_id ?? null,
        project_temp_id: habit.project_temp_id ?? null,
        frequency: habit.frequency,
        sort_order: habit.sort_order,
        ai_generated: habit.ai_generated,
        status: 'draft',
      }),
    );
  }

  for (const routine of plan.routines) {
    await createDraftRoutine(
      draftId,
      createDraftRoutineSchema.parse({
        temp_id: routine.temp_id,
        title: routine.title,
        description: routine.description ?? null,
        sort_order: routine.sort_order,
        ai_generated: routine.ai_generated,
        status: 'draft',
      }),
    );
  }

  for (const step of plan.routine_steps) {
    await createDraftRoutineStep(
      draftId,
      createDraftRoutineStepSchema.parse({
        temp_id: step.temp_id,
        parent_temp_id: step.routine_temp_id,
        title: step.title,
        description: step.description ?? null,
        sort_order: step.sort_order,
        ai_generated: step.ai_generated,
        status: 'draft',
      }),
    );
  }

  for (const event of plan.first_week_calendar_events) {
    await createDraftCalendarEvent(
      draftId,
      createDraftCalendarEventSchema.parse({
        temp_id: event.temp_id,
        title: event.title,
        notes: event.notes ?? null,
        event_type: event.event_type,
        start_at: event.start_at,
        end_at: event.end_at ?? null,
        all_day: event.all_day ?? false,
        task_temp_id: event.task_temp_id ?? null,
        habit_temp_id: event.habit_temp_id ?? null,
        routine_temp_id: event.routine_temp_id ?? null,
        sort_order: event.sort_order,
        ai_generated: event.ai_generated,
        status: 'draft',
      }),
    );
  }
}

export async function fetchPlanFromEdge(draftId: string): Promise<unknown> {
  const draft = await getPlanDraftById(draftId);

  const { data, error } = await supabase.functions.invoke('generate-plan', {
    body: {
      draft_id: draftId,
      dream_text: draft.dream_text,
      dream_category: draft.dream_category,
      raw_discovery_answers: draft.raw_discovery_answers,
    },
  });

  if (error) {
    throw new PlanGenerationError(error.message, 'EDGE_FUNCTION_ERROR');
  }

  if (!data) {
    throw new PlanGenerationError('No response from plan generation service', 'EDGE_FUNCTION_EMPTY');
  }

  if (typeof data === 'object' && data !== null && 'error' in data) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Plan generation request failed';
    throw new PlanGenerationError(message, 'EDGE_FUNCTION_FAILED');
  }

  return data;
}

export async function generateAndSavePlan(draftId: string): Promise<void> {
  const draft = await getPlanDraftById(draftId);

  if (draft.current_step === DREAM_CURRENT_STEP_REVIEW_READY) {
    const entities = await getDraftEntities(draftId);
    if (entities.goals.length > 0) return;
  }

  const userId = await getCurrentUserId();

  const { error: stepError } = await supabase
    .from('plan_drafts')
    .update({ current_step: DREAM_CURRENT_STEP_PLAN_BUILDING })
    .eq('id', draftId)
    .eq('user_id', userId)
    .is('deleted_at', null);

  if (stepError) throw fromPostgrestError(stepError);

  const rawPlan = await fetchPlanFromEdge(draftId);
  const plan = parseAiPlanResponse(rawPlan);

  await clearDraftPlanEntities(draftId);

  try {
    await saveAiPlanToDraft(draftId, plan);
  } catch (error) {
    await clearDraftPlanEntities(draftId);
    throw error;
  }

  const { error: finalizeError } = await supabase
    .from('plan_drafts')
    .update({
      current_step: DREAM_CURRENT_STEP_REVIEW_READY,
      raw_ai_payload: toJson(plan as unknown as Record<string, unknown>),
    })
    .eq('id', draftId)
    .eq('user_id', userId)
    .is('deleted_at', null);

  if (finalizeError) {
    await clearDraftPlanEntities(draftId);
    throw fromPostgrestError(finalizeError);
  }
}
