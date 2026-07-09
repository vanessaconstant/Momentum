import { computeEndAt } from '@/lib/rescheduleDates';
import {
  buildCalendarSubtitle,
  resolveItemStartAt,
} from '@/lib/calendarView';
import {
  addDays,
  eachDateInRange,
  endOfLocalDay,
  startOfLocalDay,
  toDateKey,
} from '@/lib/dateUtils';
import { isHabitScheduledOnDay } from '@/lib/habitStreaks';
import { getCurrentUserId, throwOnErrorList } from '@/lib/serviceUtils';
import { supabase } from '@/lib/supabase';
import { listCalendarEvents } from '@/services/calendarEvents.service';
import { listGoals } from '@/services/goals.service';
import { listHabits } from '@/services/habits.service';
import { listMilestones } from '@/services/milestones.service';
import { listProjects } from '@/services/projects.service';
import { listRoutineSteps, listRoutines } from '@/services/routines.service';
import { listTasks } from '@/services/tasks.service';
import type { CalendarItem, CalendarItemType } from '@/types/calendar';
import type { Milestone, Task } from '@/types/entities';

function formatTaskStatus(status: Task['status']): string {
  if (status === 'completed') return 'Completed';
  if (status === 'in_progress') return 'In progress';
  if (status === 'scheduled') return 'Scheduled';
  return 'Pending';
}

function formatMilestoneStatus(status: Milestone['status']): string {
  if (status === 'completed') return 'Completed';
  if (status === 'in_progress') return 'In progress';
  return 'Not started';
}

function taskIconFields(task: Task) {
  return {
    category: task.category,
    iconKey: task.icon_key,
    iconColor: task.icon_color,
  };
}

async function listRoutineCompletionsInRange(
  routineIds: string[],
  startKey: string,
  endKey: string,
): Promise<{ routine_id: string; completed_on: string }[]> {
  if (routineIds.length === 0) return [];
  const userId = await getCurrentUserId();
  return throwOnErrorList(
    await supabase
      .from('routine_step_completions')
      .select('routine_id, completed_on')
      .eq('user_id', userId)
      .in('routine_id', routineIds)
      .gte('completed_on', startKey)
      .lte('completed_on', endKey),
  );
}

export async function getCalendarItemsForRange(start: Date, end: Date): Promise<CalendarItem[]> {
  const rangeStart = startOfLocalDay(start);
  const rangeEnd = endOfLocalDay(end);
  const startKey = toDateKey(rangeStart);
  const endKey = toDateKey(rangeEnd);

  const [tasks, events, habits, routines, milestones, projects, goals] = await Promise.all([
    listTasks(),
    listCalendarEvents({ startAt: rangeStart.toISOString(), endAt: rangeEnd.toISOString() }),
    listHabits(),
    listRoutines(),
    listMilestones(),
    listProjects(),
    listGoals(),
  ]);
  const routineSteps = await Promise.all(routines.map((routine) => listRoutineSteps(routine.id))).then(
    (groups) => groups.flat(),
  );

  const projectMap = new Map(projects.map((project) => [project.id, project]));
  const goalMap = new Map(goals.map((goal) => [goal.id, goal]));
  const routineStepCounts = routines.reduce<Record<string, number>>((counts, routine) => {
    counts[routine.id] = routineSteps.filter((step) => step.routine_id === routine.id).length;
    return counts;
  }, {});

  const routineIds = routines.map((routine) => routine.id);
  const routineCompletions = await listRoutineCompletionsInRange(routineIds, startKey, endKey);
  const routineProgressByDay = routineCompletions.reduce<Record<string, Record<string, number>>>(
    (map, row) => {
      map[row.completed_on] = map[row.completed_on] ?? {};
      map[row.completed_on][row.routine_id] = (map[row.completed_on][row.routine_id] ?? 0) + 1;
      return map;
    },
    {},
  );

  const items: CalendarItem[] = [];
  const seen = new Set<string>();

  const addItem = (item: CalendarItem) => {
    const key = `${item.sourceType}:${item.sourceId}:${item.dateKey}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push(item);
  };

  const resolveLinks = (goalId?: string | null, projectId?: string | null) => {
    const project = projectId ? projectMap.get(projectId) : undefined;
    const goal = goalId ? goalMap.get(goalId) : project ? goalMap.get(project.goal_id) : undefined;
    return {
      linkedGoalId: goal?.id,
      linkedGoalTitle: goal?.title,
      linkedProjectId: project?.id,
      linkedProjectTitle: project?.title,
    };
  };

  const taskEventDays = new Set<string>();
  const habitEventDays = new Set<string>();
  const routineEventDays = new Set<string>();

  for (const event of events) {
    const eventDate = startOfLocalDay(new Date(event.start_at));
    const dateKey = toDateKey(eventDate);

    if (event.task_id) {
      const task = tasks.find((row) => row.id === event.task_id);
      if (task) {
        taskEventDays.add(`${event.task_id}:${dateKey}`);
        const taskLinks = resolveLinks(task.goal_id, task.project_id);
        addItem({
          id: `event:${event.id}`,
          title: event.title,
          type: 'task',
          dateKey,
          startAt: event.start_at,
          endAt: event.end_at,
          allDay: event.all_day,
          status: formatTaskStatus(task.status),
          sourceType: 'calendar_event',
          sourceId: event.id,
          eventId: event.id,
          taskId: task.id,
          description: event.notes,
          timeLabel: resolveItemStartAt(dateKey, event.start_at, null, event.all_day).timeLabel,
          subtitle: buildCalendarSubtitle('task', {
            goalTitle: taskLinks.linkedGoalTitle,
            projectTitle: taskLinks.linkedProjectTitle,
            status: formatTaskStatus(task.status),
          }),
          ...taskLinks,
          ...taskIconFields(task),
        });
        continue;
      }
    }

    if (event.habit_id) {
      habitEventDays.add(`${event.habit_id}:${dateKey}`);
      const habit = habits.find((row) => row.id === event.habit_id);
      const habitLinks = resolveLinks(habit?.goal_id, habit?.project_id);
      addItem({
        id: `event:${event.id}`,
        title: event.title,
        type: 'habit',
        dateKey,
        startAt: event.start_at,
        endAt: event.end_at,
        allDay: event.all_day,
        sourceType: 'calendar_event',
        sourceId: event.id,
        eventId: event.id,
        habitId: habit?.id,
        description: event.notes,
        timeLabel: resolveItemStartAt(dateKey, event.start_at, null, event.all_day).timeLabel,
        subtitle: buildCalendarSubtitle('habit', {
          goalTitle: habitLinks.linkedGoalTitle,
          projectTitle: habitLinks.linkedProjectTitle,
        }),
        ...habitLinks,
      });
      continue;
    }

    if (event.routine_id) {
      routineEventDays.add(`${event.routine_id}:${dateKey}`);
      const total = routineStepCounts[event.routine_id] ?? 0;
      const completed = routineProgressByDay[dateKey]?.[event.routine_id] ?? 0;
      addItem({
        id: `event:${event.id}`,
        title: event.title,
        type: 'routine',
        dateKey,
        startAt: event.start_at,
        endAt: event.end_at,
        allDay: event.all_day,
        sourceType: 'calendar_event',
        sourceId: event.id,
        eventId: event.id,
        routineId: event.routine_id,
        description: event.notes,
        timeLabel: resolveItemStartAt(dateKey, event.start_at, null, event.all_day).timeLabel,
        subtitle: buildCalendarSubtitle('routine', {
          routineProgress: { completed, total },
        }),
      });
      continue;
    }

    addItem({
      id: `event:${event.id}`,
      title: event.title,
      type: 'event',
      dateKey,
      startAt: event.start_at,
      endAt: event.end_at,
      allDay: event.all_day,
      sourceType: 'calendar_event',
      sourceId: event.id,
      eventId: event.id,
      description: event.notes,
      timeLabel: resolveItemStartAt(dateKey, event.start_at, null, event.all_day).timeLabel,
      subtitle: buildCalendarSubtitle('event', {}),
    });
  }

  for (const task of tasks) {
    if (!task.scheduled_for || task.scheduled_for < startKey || task.scheduled_for > endKey) continue;
    if (task.status === 'completed' || task.status === 'removed') continue;
    if (taskEventDays.has(`${task.id}:${task.scheduled_for}`)) continue;

    const schedule = resolveItemStartAt(task.scheduled_for, null, task.scheduled_time, false);
    const endAt =
      schedule.startAt && task.estimated_minutes
        ? computeEndAt(schedule.startAt, task.estimated_minutes)
        : null;
    const links = resolveLinks(task.goal_id, task.project_id);
    addItem({
      id: `task:${task.id}:${task.scheduled_for}`,
      title: task.title,
      type: 'task',
      dateKey: task.scheduled_for,
      startAt: schedule.startAt,
      endAt,
      allDay: schedule.allDay && Boolean(task.scheduled_time),
      status: formatTaskStatus(task.status),
      sourceType: 'task',
      sourceId: task.id,
      taskId: task.id,
      durationMinutes: task.estimated_minutes,
      description: task.description,
      timeLabel: schedule.timeLabel,
      subtitle: buildCalendarSubtitle('task', {
        goalTitle: links.linkedGoalTitle,
        projectTitle: links.linkedProjectTitle,
        status: formatTaskStatus(task.status),
      }),
      ...links,
      ...taskIconFields(task),
    });
  }

  for (const date of eachDateInRange(rangeStart, rangeEnd)) {
    const dateKey = toDateKey(date);
    for (const habit of habits) {
      if (!isHabitScheduledOnDay(date, habit)) continue;
      if (habitEventDays.has(`${habit.id}:${dateKey}`)) continue;
      const links = resolveLinks(habit.goal_id, habit.project_id);
      addItem({
        id: `habit:${habit.id}:${dateKey}`,
        title: habit.title,
        type: 'habit',
        dateKey,
        startAt: null,
        endAt: null,
        allDay: true,
        sourceType: 'habit',
        sourceId: habit.id,
        habitId: habit.id,
        description: habit.description,
        timeLabel: 'All day',
        subtitle: buildCalendarSubtitle('habit', {
          goalTitle: links.linkedGoalTitle,
          projectTitle: links.linkedProjectTitle,
        }),
        ...links,
      });
    }
  }

  for (const milestone of milestones) {
    if (!milestone.due_date || milestone.due_date < startKey || milestone.due_date > endKey) continue;
    const project = projectMap.get(milestone.project_id);
    const links = resolveLinks(project?.goal_id, project?.id);
    addItem({
      id: `milestone:${milestone.id}:${milestone.due_date}`,
      title: milestone.title,
      type: 'milestone',
      dateKey: milestone.due_date,
      startAt: null,
      endAt: null,
      allDay: true,
      status: formatMilestoneStatus(milestone.status),
      sourceType: 'milestone',
      sourceId: milestone.id,
      milestoneId: milestone.id,
      description: milestone.description,
      timeLabel: 'All day',
      subtitle: buildCalendarSubtitle('milestone', {
        goalTitle: links.linkedGoalTitle,
        projectTitle: links.linkedProjectTitle,
        status: formatMilestoneStatus(milestone.status),
      }),
      ...links,
    });
  }

  return items;
}

export async function getCalendarItemDetail(
  type: CalendarItemType,
  sourceId: string,
): Promise<CalendarItem | null> {
  const now = new Date();
  const items = await getCalendarItemsForRange(addDays(now, -180), addDays(now, 180));

  const match = items.find((item) => {
    if (type === 'task' && item.type === 'task') {
      return item.sourceId === sourceId || item.id.includes(sourceId);
    }
    if (type === 'event' && item.type === 'event') return item.sourceId === sourceId;
    if (type === 'milestone' && item.type === 'milestone') return item.sourceId === sourceId;
    return item.type === type && item.sourceId === sourceId;
  });

  return match ?? null;
}
