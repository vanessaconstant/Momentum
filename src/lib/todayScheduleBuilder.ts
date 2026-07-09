import type { TaskIconInput } from '@/lib/taskIconMap';
import type { Ionicons } from '@expo/vector-icons';

import { formatMinutesLabel, timeToMinutes } from '@/stores/dayScheduleStore';
import type {
  TodayRoutineCardItem,
  TodayTimelineItem,
} from '@/types/today';

export type ScheduleItemKind =
  | 'wake'
  | 'sleep'
  | 'routine'
  | 'timeline'
  | 'prompt';

export interface TodayScheduleItem {
  id: string;
  kind: ScheduleItemKind;
  sortMinutes: number;
  timeLabel: string;
  title: string;
  subtitle?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  taskIcon?: TaskIconInput;
  isActive?: boolean;
  routine?: TodayRoutineCardItem;
  timeline?: TodayTimelineItem;
  promptAction?: 'create-morning-routine' | 'create-night-routine' | 'add-first-item';
}

function parseTimelineMinutes(timeLabel: string): number {
  if (!timeLabel || timeLabel === 'All day') return 12 * 60;
  const match = timeLabel.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return 12 * 60;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function timelineItemVisuals(item: TodayTimelineItem): Pick<TodayScheduleItem, 'icon' | 'iconColor' | 'taskIcon'> {
  if (item.eventType === 'task') {
    return {
      icon: 'checkbox-outline',
      iconColor: '#60A5FA',
      taskIcon: {
        title: item.title,
        category: item.category,
        iconKey: item.iconKey,
        iconColor: item.iconColor,
        projectTitle: item.projectTitle,
      },
    };
  }
  if (item.eventType === 'habit') return { icon: 'barbell-outline', iconColor: '#4ADE80' };
  if (item.eventType === 'routine') return { icon: 'repeat-outline', iconColor: '#FBBF24' };
  return { icon: 'calendar-outline', iconColor: '#60A5FA' };
}

function routineSlotIcon(slot: TodayRoutineCardItem['slot']): {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
} {
  if (slot === 'night') return { icon: 'moon-outline', iconColor: '#A78BFA' };
  return { icon: 'sunny-outline', iconColor: '#FBBF24' };
}

function inferRoutineSlot(title: string, index: number, total: number): TodayRoutineCardItem['slot'] {
  const lower = title.toLowerCase();
  if (lower.includes('night') || lower.includes('evening')) return 'night';
  if (lower.includes('morning')) return 'morning';
  if (index === 0) return 'morning';
  if (index === total - 1) return 'night';
  return 'other';
}

export function enrichRoutineSlots(routines: TodayRoutineCardItem[]): TodayRoutineCardItem[] {
  return routines.map((routine, index) => ({
    ...routine,
    slot: routine.slot ?? inferRoutineSlot(routine.title, index, routines.length),
  }));
}

interface BuildScheduleInput {
  wakeTime: string;
  sleepTime: string;
  routines: TodayRoutineCardItem[];
  timeline: TodayTimelineItem[];
  now?: Date;
}

export function buildTodaySchedule({
  wakeTime,
  sleepTime,
  routines,
  timeline,
  now = new Date(),
}: BuildScheduleInput): TodayScheduleItem[] {
  const enrichedRoutines = enrichRoutineSlots(routines);
  const routineIds = new Set(enrichedRoutines.map((routine) => routine.id));
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const items: TodayScheduleItem[] = [];

  items.push({
    id: 'wake',
    kind: 'wake',
    sortMinutes: timeToMinutes(wakeTime),
    timeLabel: formatMinutesLabel(timeToMinutes(wakeTime)),
    title: 'Wake Up',
    subtitle: 'Hydrate and take a deep breath',
    icon: 'sunny-outline',
    iconColor: '#A78BFA',
    isActive: currentMinutes >= timeToMinutes(wakeTime) && currentMinutes < timeToMinutes(wakeTime) + 30,
  });

  for (const routine of enrichedRoutines) {
    const icon = routineSlotIcon(routine.slot);
    const routineMinutes = routine.scheduledTimeLabel
      ? parseTimelineMinutes(routine.scheduledTimeLabel)
      : routine.slot === 'night'
        ? Math.max(timeToMinutes(sleepTime) - 120, timeToMinutes(wakeTime) + 60)
        : timeToMinutes(wakeTime) + 30;

    items.push({
      id: `routine-${routine.id}`,
      kind: 'routine',
      sortMinutes: routineMinutes,
      timeLabel: routine.scheduledTimeLabel ?? formatMinutesLabel(routineMinutes),
      title: routine.title,
      subtitle: `${routine.completedCount} / ${routine.totalCount} completed`,
      ...icon,
      routine,
      isActive:
        currentMinutes >= routineMinutes - 15 &&
        currentMinutes <= routineMinutes + 90 &&
        routine.completedCount < routine.totalCount,
    });
  }

  for (const entry of timeline) {
    if (entry.routineId && routineIds.has(entry.routineId)) continue;
    const icon = timelineItemVisuals(entry);
    const sortMinutes = parseTimelineMinutes(entry.timeLabel);
    items.push({
      id: `timeline-${entry.id}`,
      kind: 'timeline',
      sortMinutes,
      timeLabel: entry.timeLabel === 'All day' ? formatMinutesLabel(sortMinutes) : entry.timeLabel,
      title: entry.title,
      subtitle: [entry.projectTitle, entry.goalTitle].filter(Boolean).join(' · ') || undefined,
      ...icon,
      timeline: entry,
      isActive: !entry.completed && Math.abs(sortMinutes - currentMinutes) <= 30,
    });
  }

  if (!enrichedRoutines.some((routine) => routine.slot === 'morning')) {
    items.push({
      id: 'prompt-morning',
      kind: 'prompt',
      sortMinutes: timeToMinutes(wakeTime) + 20,
      timeLabel: formatMinutesLabel(timeToMinutes(wakeTime) + 20),
      title: 'Create a morning routine',
      subtitle: 'Start your day with less friction.',
      icon: 'sunny-outline',
      iconColor: '#FBBF24',
      promptAction: 'create-morning-routine',
    });
  }

  if (!enrichedRoutines.some((routine) => routine.slot === 'night')) {
    items.push({
      id: 'prompt-night',
      kind: 'prompt',
      sortMinutes: Math.max(timeToMinutes(sleepTime) - 120, timeToMinutes(wakeTime) + 180),
      timeLabel: formatMinutesLabel(Math.max(timeToMinutes(sleepTime) - 120, timeToMinutes(wakeTime) + 180)),
      title: 'Create a night routine',
      subtitle: 'Close your day calmly.',
      icon: 'moon-outline',
      iconColor: '#A78BFA',
      promptAction: 'create-night-routine',
    });
  }

  items.push({
    id: 'sleep',
    kind: 'sleep',
    sortMinutes: timeToMinutes(sleepTime),
    timeLabel: formatMinutesLabel(timeToMinutes(sleepTime)),
    title: 'Sleep',
    subtitle: 'Rest and recharge',
    icon: 'bed-outline',
    iconColor: '#A78BFA',
  });

  if (timeline.length === 0 && enrichedRoutines.length === 0) {
    items.push({
      id: 'prompt-first-item',
      kind: 'prompt',
      sortMinutes: timeToMinutes(wakeTime) + 180,
      timeLabel: formatMinutesLabel(timeToMinutes(wakeTime) + 180),
      title: 'Add your first task or event',
      subtitle: 'Build the day you want, one block at a time.',
      icon: 'add-circle-outline',
      iconColor: '#A78BFA',
      promptAction: 'add-first-item',
    });
  }

  return items.sort((a, b) => a.sortMinutes - b.sortMinutes);
}
