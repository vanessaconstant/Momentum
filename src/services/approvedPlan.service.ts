import { addDays, endOfLocalDay, isSameLocalDay, startOfLocalDay } from '@/lib/dateUtils';
import { getCurrentUserId, throwOnErrorList } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { getGoalById } from '@/services/goals.service';
import { listCalendarEvents } from '@/services/calendarEvents.service';
import { listHabits } from '@/services/habits.service';
import { listMilestones } from '@/services/milestones.service';
import { listProjects } from '@/services/projects.service';
import { getTaskById, listTasks } from '@/services/tasks.service';
import type { CalendarEvent, Goal, Project, Task } from '@/types/entities';

export interface ApprovedPlanSummary {
  goalCount: number;
  projectCount: number;
  milestoneCount: number;
  firstWeekEventCount: number;
  goalTitle: string | null;
}

export interface FirstStepDetails {
  event: CalendarEvent | null;
  goal: Goal | null;
  project: Project | null;
  task: Task | null;
  estimatedMinutes: number | null;
}

export interface ApprovedPlanSummaryOptions {
  goalId: string;
  draftId?: string;
  projectCount?: number;
  milestoneCount?: number;
}

async function getMappedCalendarEventIds(draftId: string): Promise<string[]> {
  const userId = await getCurrentUserId();
  const rows = throwOnErrorList(
    await supabase
      .from('draft_to_production_map')
      .select('production_id')
      .eq('draft_id', draftId)
      .eq('user_id', userId)
      .eq('entity_type', 'calendar_event'),
  );
  return rows.map((row) => row.production_id as string);
}

async function getPlanScopeIds(goalId: string) {
  const [tasks, habits, projects] = await Promise.all([
    listTasks({ goalId }),
    listHabits().then((items) => items.filter((habit) => habit.goal_id === goalId)),
    listProjects({ goalId }),
  ]);

  return {
    tasks,
    habits,
    projects,
    taskIds: new Set(tasks.map((task) => task.id)),
    habitIds: new Set(habits.map((habit) => habit.id)),
  };
}

function eventBelongsToPlan(
  event: CalendarEvent,
  taskIds: Set<string>,
  habitIds: Set<string>,
  mappedEventIds: Set<string>,
): boolean {
  if (mappedEventIds.has(event.id)) return true;
  if (event.task_id && taskIds.has(event.task_id)) return true;
  if (event.habit_id && habitIds.has(event.habit_id)) return true;
  return false;
}

async function listPlanCalendarEvents(goalId: string, draftId?: string): Promise<CalendarEvent[]> {
  const { taskIds, habitIds } = await getPlanScopeIds(goalId);
  const mappedEventIds = draftId ? new Set(await getMappedCalendarEventIds(draftId)) : new Set<string>();

  if (mappedEventIds.size > 0) {
    const userId = await getCurrentUserId();
    const mapped = throwOnErrorList(
      await supabase
        .from('calendar_events')
        .select('*')
        .eq('user_id', userId)
        .in('id', [...mappedEventIds])
        .is('deleted_at', null)
        .order('start_at', { ascending: true }),
    );
    if (mapped.length > 0) return mapped;
  }

  const events = await listCalendarEvents({ startAt: startOfLocalDay().toISOString() });
  return events
    .filter((event) => eventBelongsToPlan(event, taskIds, habitIds, mappedEventIds))
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
}

export async function getApprovedPlanSummary(
  options: ApprovedPlanSummaryOptions,
): Promise<ApprovedPlanSummary> {
  const { goalId, draftId, projectCount, milestoneCount } = options;

  const goal = await getGoalById(goalId).catch(() => null);
  const projects = await listProjects({ goalId });

  const milestoneGroups = await Promise.all(
    projects.map((project) => listMilestones({ projectId: project.id })),
  );
  const milestones = milestoneGroups.flat();

  const weekStart = startOfLocalDay();
  const weekEnd = endOfLocalDay(addDays(weekStart, 7));
  const planEvents = await listPlanCalendarEvents(goalId, draftId);
  const firstWeekEvents = planEvents.filter((event) => {
    const start = new Date(event.start_at);
    return start >= weekStart && start <= weekEnd;
  });

  return {
    goalCount: goal ? 1 : 0,
    projectCount: projectCount ?? projects.length,
    milestoneCount: milestoneCount ?? milestones.length,
    firstWeekEventCount: firstWeekEvents.length,
    goalTitle: goal?.title ?? null,
  };
}

export async function getFirstProjectIdForGoal(goalId: string): Promise<string | null> {
  const projects = await listProjects({ goalId });
  return projects[0]?.id ?? null;
}

export async function getFirstStepDetails(
  goalId: string,
  draftId?: string,
): Promise<FirstStepDetails> {
  const goal = await getGoalById(goalId).catch(() => null);
  const { projects, taskIds } = await getPlanScopeIds(goalId);
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const planEvents = await listPlanCalendarEvents(goalId, draftId);

  const now = new Date();
  const todayEvents = planEvents.filter((event) => isSameLocalDay(new Date(event.start_at), now));
  const event = todayEvents[0] ?? planEvents[0] ?? null;

  if (!event) {
    return { event: null, goal, project: null, task: null, estimatedMinutes: null };
  }

  let task: Task | null = null;
  if (event.task_id && taskIds.has(event.task_id)) {
    task = await getTaskById(event.task_id).catch(() => null);
  }

  const project = task?.project_id ? (projectMap.get(task.project_id) ?? null) : null;

  return {
    event,
    goal,
    project,
    task,
    estimatedMinutes: task?.estimated_minutes ?? null,
  };
}
