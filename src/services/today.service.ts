import { endOfLocalDay, startOfLocalDay } from '@/lib/dateUtils';
import { getGoalPresentation } from '@/lib/goalPresentation';
import { getHabitPresentation } from '@/lib/habitPresentation';
import { isHabitScheduledOnDay, parseFrequencyConfig } from '@/lib/habitStreaks';
import { computeMomentumFromStreaks } from '@/lib/momentum';
import { computeWeeklyProgressChange, computeWeightedProgress, milestoneCompletion } from '@/lib/progress';
import { listCalendarEvents } from '@/services/calendarEvents.service';
import { listGoals } from '@/services/goals.service';
import { listHabitCompletionsForDate } from '@/services/habitCompletions.service';
import { listHabits } from '@/services/habits.service';
import { listMilestones } from '@/services/milestones.service';
import { listProjects } from '@/services/projects.service';
import { listRoutineStepCompletionsForDate } from '@/services/routineCompletions.service';
import { listRoutineSteps, listRoutines } from '@/services/routines.service';
import { getUnresolvedMissedTasks } from '@/services/missedTasks.service';
import { listTasks } from '@/services/tasks.service';
import type {
  TodayFocusItem,
  TodayGoalStripItem,
  TodayHabitStripItem,
  TodayNextMilestoneItem,
  TodayRoutineCardItem,
  TodayScreenData,
  TodayTimelineItem,
} from '@/types/today';
import type { CalendarEvent, Goal, Habit, Milestone, Project, Routine, Task } from '@/types/entities';

function formatTimelineTime(startAt: string, allDay: boolean): string {
  if (allDay) return 'All day';
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function buildGoalStrip(
  goals: Goal[],
  projects: Project[],
  milestones: Milestone[],
  habits: Habit[],
): TodayGoalStripItem[] {
  const projectsByGoal = new Map<string, Project[]>();
  for (const project of projects) {
    const list = projectsByGoal.get(project.goal_id) ?? [];
    list.push(project);
    projectsByGoal.set(project.goal_id, list);
  }

  const milestonesByProject = new Map<string, Milestone[]>();
  for (const milestone of milestones) {
    const list = milestonesByProject.get(milestone.project_id) ?? [];
    list.push(milestone);
    milestonesByProject.set(milestone.project_id, list);
  }

  return goals
    .filter((goal) => goal.status === 'active')
    .map((goal) => {
      const goalProjects = projectsByGoal.get(goal.id) ?? [];
      const goalMilestones = goalProjects.flatMap(
        (project) => milestonesByProject.get(project.id) ?? [],
      );
      const presentation = getGoalPresentation(goal.id);
      const goalHabits = habits.filter((habit) => habit.goal_id === goal.id);

      const openMilestone = goalMilestones.find(
        (milestone) => milestone.status !== 'completed' && milestone.status !== 'skipped',
      );

      return {
        id: goal.id,
        title: goal.title,
        progress: computeWeightedProgress(goalMilestones),
        icon: presentation.icon,
        iconColor: presentation.iconColor,
        firstProjectId: goalProjects[0]?.id,
        weeklyChange: computeWeeklyProgressChange(goalMilestones),
        momentum: computeMomentumFromStreaks(goalHabits.map((habit) => habit.current_streak)),
        nextStepText: openMilestone ? `Next: ${openMilestone.title}` : undefined,
      };
    });
}

function buildTodayHabits(habits: Habit[], completedHabitIds: Set<string>): TodayHabitStripItem[] {
  const today = startOfLocalDay();

  return habits
    .filter((habit) => isHabitScheduledOnDay(today, habit))
    .slice(0, 8)
    .map((habit) => {
      const presentation = getHabitPresentation(habit.id);
      const config = parseFrequencyConfig(habit.frequency_config);
      const target = Math.max(1, Number(config?.daily_target ?? 1));
      const completedToday = completedHabitIds.has(habit.id);
      const current = completedToday ? target : 0;
      const unit = config?.unit as string | undefined;

      let completionLabel = `${current}/${target}`;
      if (unit === 'min') completionLabel = `${current}/${target} min`;
      if (unit === 'steps') completionLabel = `${current.toLocaleString()}/${target >= 1000 ? `${target / 1000}k` : target}`;

      return {
        id: habit.id,
        title: habit.title,
        icon: presentation.icon,
        iconColor: presentation.iconColor,
        progress: target > 0 ? current / target : completedToday ? 1 : 0,
        completionLabel,
        completedToday,
      };
    });
}

function pickFocusItem(
  events: CalendarEvent[],
  tasks: Task[],
  projects: Project[],
  goals: Goal[],
  milestones: Milestone[],
): TodayFocusItem | null {
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const goalMap = new Map(goals.map((goal) => [goal.id, goal]));
  const milestoneMap = new Map(milestones.map((milestone) => [milestone.id, milestone]));
  const taskMap = new Map(tasks.map((task) => [task.id, task]));

  const now = new Date();
  const todayTasks = tasks.filter(
    (task) =>
      task.scheduled_for &&
      isSameLocalDay(new Date(`${task.scheduled_for}T12:00:00`), now) &&
      task.status !== 'completed',
  );

  const taskEvents = events
    .filter((event) => event.event_type === 'task' && event.task_id)
    .map((event) => ({
      event,
      task: event.task_id ? taskMap.get(event.task_id) : undefined,
    }))
    .filter((item) => item.task && item.task.status !== 'completed');

  const ranked = [
    ...taskEvents.map((item) => ({ kind: 'event' as const, at: item.event.start_at, ...item })),
    ...todayTasks.map((task) => ({
      kind: 'task' as const,
      at: `${task.scheduled_for}T09:00:00`,
      task,
      event: undefined,
    })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  const focus = ranked[0];
  if (!focus) {
    const fallbackEvent = events.find((event) => event.event_type !== 'event');
    if (!fallbackEvent) return null;

    const linkedTask = fallbackEvent.task_id ? taskMap.get(fallbackEvent.task_id) : undefined;
    const project = linkedTask?.project_id ? projectMap.get(linkedTask.project_id) : undefined;
    const goal = linkedTask?.goal_id ? goalMap.get(linkedTask.goal_id) : undefined;
    const milestone = linkedTask?.milestone_id
      ? milestoneMap.get(linkedTask.milestone_id)
      : undefined;

    return {
      title: fallbackEvent.title,
      goalTitle: goal?.title,
      projectTitle: project?.title,
      milestoneTitle: milestone?.title,
      estimatedMinutes: linkedTask?.estimated_minutes ?? undefined,
      taskId: linkedTask?.id,
      eventId: fallbackEvent.id,
      projectId: project?.id,
    };
  }

  const task = focus.kind === 'event' ? focus.task : focus.task;
  const event = focus.kind === 'event' ? focus.event : undefined;
  const project = task?.project_id ? projectMap.get(task.project_id) : undefined;
  const goal = task?.goal_id ? goalMap.get(task.goal_id) : undefined;
  const milestone = task?.milestone_id ? milestoneMap.get(task.milestone_id) : undefined;

  return {
    title: event?.title ?? task?.title ?? 'Today’s focus',
    goalTitle: goal?.title,
    projectTitle: project?.title,
    milestoneTitle: milestone?.title,
    estimatedMinutes: task?.estimated_minutes ?? undefined,
    taskId: task?.id,
    eventId: event?.id,
    projectId: project?.id,
  };
}

function pickNextMilestone(
  milestones: Milestone[],
  projects: Project[],
  goals: Goal[],
  tasks: Task[],
): TodayNextMilestoneItem | null {
  const openMilestones = milestones
    .filter((milestone) => milestone.status !== 'completed' && milestone.status !== 'skipped')
    .sort((a, b) => milestoneCompletion(b) - milestoneCompletion(a));

  const milestone = openMilestones[0];
  if (!milestone) return null;

  const project = projects.find((item) => item.id === milestone.project_id);
  const goal = project ? goals.find((item) => item.id === project.goal_id) : undefined;
  const linkedTask = tasks.find(
    (task) => task.milestone_id === milestone.id && task.status !== 'completed',
  );

  const isNumeric =
    milestone.milestone_type !== 'checkbox' &&
    milestone.target_value != null &&
    milestone.target_value > 0;

  const current = Number(milestone.current_value ?? milestone.start_value ?? 0);
  const target = Number(milestone.target_value ?? (milestone.milestone_type === 'checkbox' ? 1 : 0));

  return {
    id: milestone.id,
    title: milestone.title,
    current: isNumeric ? current : milestone.status === 'in_progress' ? 0 : 0,
    target: isNumeric ? target : 1,
    unit: milestone.unit ?? (milestone.milestone_type === 'checkbox' ? 'step' : 'units'),
    goalTitle: goal?.title,
    projectTitle: project?.title,
    projectId: project?.id,
    goalId: goal?.id,
    suggestedNextStep: linkedTask?.title,
    showNumericProgress: isNumeric,
  };
}

function buildTimeline(
  events: CalendarEvent[],
  tasks: Task[],
  habits: Habit[],
  routines: Routine[],
  routineSteps: { routine_id: string }[],
  projects: Project[],
  goals: Goal[],
): TodayTimelineItem[] {
  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const goalMap = new Map(goals.map((goal) => [goal.id, goal]));
  const taskMap = new Map(tasks.map((task) => [task.id, task]));
  const habitMap = new Map(habits.map((habit) => [habit.id, habit]));
  const routineMap = new Map(routines.map((routine) => [routine.id, routine]));

  const routineStepCounts = routineSteps.reduce<Record<string, number>>((counts, step) => {
    counts[step.routine_id] = (counts[step.routine_id] ?? 0) + 1;
    return counts;
  }, {});

  return events.map((event) => {
    const task = event.task_id ? taskMap.get(event.task_id) : undefined;
    const habit = event.habit_id ? habitMap.get(event.habit_id) : undefined;
    const routine = event.routine_id ? routineMap.get(event.routine_id) : undefined;
    const project = task?.project_id ? projectMap.get(task.project_id) : habit?.project_id
      ? projectMap.get(habit.project_id)
      : undefined;
    const goal = task?.goal_id
      ? goalMap.get(task.goal_id)
      : habit?.goal_id
        ? goalMap.get(habit.goal_id)
        : project
          ? goalMap.get(project.goal_id)
          : undefined;

    const relationshipBadge =
      event.event_type === 'task'
        ? 'Task'
        : event.event_type === 'habit'
          ? 'Habit'
          : event.event_type === 'routine'
            ? 'Routine'
            : 'Event';

    return {
      id: event.id,
      timeLabel: formatTimelineTime(event.start_at, event.all_day),
      title: event.title,
      eventType: event.event_type,
      relationshipBadge,
      goalTitle: goal?.title,
      projectTitle: project?.title,
      completed: task?.status === 'completed',
      taskId: task?.id,
      habitId: habit?.id,
      routineId: routine?.id,
      routineStepCount: routine ? routineStepCounts[routine.id] : undefined,
      category: task?.category,
      iconKey: task?.icon_key,
      iconColor: task?.icon_color,
    };
  });
}

async function buildRoutineCards(
  routines: Routine[],
  routineSteps: { routine_id: string; id: string; title: string; sort_order: number }[],
  events: CalendarEvent[],
): Promise<TodayRoutineCardItem[]> {
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);
  const routineIds = routines.map((routine) => routine.id);
  const completions = await listRoutineStepCompletionsForDate(routineIds, todayKey);
  const completedStepIds = new Set(completions.map((row) => row.routine_step_id));

  const stepsByRoutine = routineSteps.reduce<Record<string, typeof routineSteps>>((map, step) => {
    map[step.routine_id] = map[step.routine_id] ? [...map[step.routine_id], step] : [step];
    return map;
  }, {});

  const completedByRoutine = completions.reduce<Record<string, number>>((counts, row) => {
    counts[row.routine_id] = (counts[row.routine_id] ?? 0) + 1;
    return counts;
  }, {});

  const scheduledByRoutine = events.reduce<Record<string, string>>((map, event) => {
    if (event.routine_id && !map[event.routine_id]) {
      map[event.routine_id] = formatTimelineTime(event.start_at, event.all_day);
    }
    return map;
  }, {});

  return routines.map((routine, index) => {
    const steps = (stepsByRoutine[routine.id] ?? [])
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((step) => ({
        id: step.id,
        title: step.title,
        completed: completedStepIds.has(step.id),
      }));
    const lower = routine.title.toLowerCase();
    const slot =
      lower.includes('night') || lower.includes('evening')
        ? 'night'
        : lower.includes('morning')
          ? 'morning'
          : index === 0
            ? 'morning'
            : index === routines.length - 1
              ? 'night'
              : 'other';

    return {
      id: routine.id,
      title: routine.title,
      completedCount: completedByRoutine[routine.id] ?? 0,
      totalCount: steps.length,
      scheduledTimeLabel: scheduledByRoutine[routine.id],
      steps,
      slot: slot as TodayRoutineCardItem['slot'],
    };
  });
}

export async function getTodayScreenData(): Promise<TodayScreenData> {
  const dayStart = startOfLocalDay().toISOString();
  const dayEnd = endOfLocalDay().toISOString();

  const [goals, projects, milestones, tasks, habits, routines, events] = await Promise.all([
    listGoals(),
    listProjects(),
    listMilestones(),
    listTasks(),
    listHabits(),
    listRoutines(),
    listCalendarEvents({ startAt: dayStart, endAt: dayEnd }),
  ]);

  const routineStepGroups = await Promise.all(routines.map((routine) => listRoutineSteps(routine.id)));
  const routineSteps = routineStepGroups.flat();

  const activeGoals = goals.filter((goal) => goal.status === 'active');
  const hasProductionData =
    activeGoals.length > 0 ||
    projects.length > 0 ||
    milestones.length > 0 ||
    tasks.length > 0 ||
    events.length > 0 ||
    habits.length > 0 ||
    routines.length > 0;

  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
  );

  const routineCards = await buildRoutineCards(routines, routineSteps, sortedEvents);
  const didntGetDone = await getUnresolvedMissedTasks(projects, goals);
  const todayKey = startOfLocalDay().toISOString().slice(0, 10);
  const todayCompletions = await listHabitCompletionsForDate(
    habits.map((habit) => habit.id),
    todayKey,
  );
  const completedHabitIds = new Set(todayCompletions.map((row) => row.habit_id));

  return {
    goals: buildGoalStrip(goals, projects, milestones, habits),
    habits: buildTodayHabits(habits, completedHabitIds),
    focus: pickFocusItem(sortedEvents, tasks, projects, goals, milestones),
    nextMilestone: pickNextMilestone(milestones, projects, goals, tasks),
    routines: routineCards,
    didntGetDone,
    missedTaskCount: didntGetDone.length,
    timeline: buildTimeline(
      sortedEvents,
      tasks,
      habits,
      routines,
      routineSteps,
      projects,
      goals,
    ),
    hasProductionData,
  };
}
