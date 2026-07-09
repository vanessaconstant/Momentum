import type { MomentumLevel } from '@/lib/momentum';

export interface TodayGoalStripItem {
  id: string;
  title: string;
  progress: number;
  icon: string;
  iconColor: string;
  firstProjectId?: string;
  weeklyChange?: number;
  momentum?: MomentumLevel;
  nextStepText?: string;
}

export interface TodayFocusItem {
  title: string;
  goalTitle?: string;
  projectTitle?: string;
  milestoneTitle?: string;
  estimatedMinutes?: number;
  taskId?: string;
  eventId?: string;
  projectId?: string;
}

export interface TodayNextMilestoneItem {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  goalTitle?: string;
  projectTitle?: string;
  projectId?: string;
  goalId?: string;
  suggestedNextStep?: string;
  showNumericProgress: boolean;
}

export type TodayTimelineEventType = 'task' | 'habit' | 'routine' | 'event';

export interface TodayTimelineItem {
  id: string;
  timeLabel: string;
  title: string;
  eventType: TodayTimelineEventType;
  relationshipBadge?: string;
  goalTitle?: string;
  projectTitle?: string;
  completed?: boolean;
  taskId?: string;
  habitId?: string;
  routineId?: string;
  routineStepCount?: number;
  category?: string | null;
  iconKey?: string | null;
  iconColor?: string | null;
}

export interface TodayHabitStripItem {
  id: string;
  title: string;
  icon: string;
  iconColor: string;
  progress: number;
  completionLabel: string;
  completedToday: boolean;
}

export interface TodayScreenData {
  goals: TodayGoalStripItem[];
  habits: TodayHabitStripItem[];
  focus: TodayFocusItem | null;
  nextMilestone: TodayNextMilestoneItem | null;
  routines: TodayRoutineCardItem[];
  didntGetDone: DidntGetDoneItem[];
  missedTaskCount: number;
  timeline: TodayTimelineItem[];
  hasProductionData: boolean;
}

export interface TodayRoutineStepItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface TodayRoutineCardItem {
  id: string;
  title: string;
  completedCount: number;
  totalCount: number;
  scheduledTimeLabel?: string;
  steps: TodayRoutineStepItem[];
  slot: 'morning' | 'night' | 'other';
}

export interface DidntGetDoneItem {
  id: string;
  title: string;
  scheduleLabel: string;
  projectTitle?: string;
  goalTitle?: string;
  scheduledFor?: string | null;
  scheduledTime?: string | null;
  calendarEventId?: string;
  category?: string | null;
  iconKey?: string | null;
  iconColor?: string | null;
}
