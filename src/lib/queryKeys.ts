export const queryKeys = {
  goals: {
    all: ['goals'] as const,
    lists: () => [...queryKeys.goals.all, 'list'] as const,
    list: (filters?: { includeDeleted?: boolean }) =>
      [...queryKeys.goals.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.goals.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.goals.details(), id] as const,
  },
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    list: (filters?: { goalId?: string; includeDeleted?: boolean }) =>
      [...queryKeys.projects.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.projects.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.projects.details(), id] as const,
  },
  milestones: {
    all: ['milestones'] as const,
    lists: () => [...queryKeys.milestones.all, 'list'] as const,
    list: (filters?: { projectId?: string; includeDeleted?: boolean }) =>
      [...queryKeys.milestones.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.milestones.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.milestones.details(), id] as const,
  },
  tasks: {
    all: ['tasks'] as const,
    lists: () => [...queryKeys.tasks.all, 'list'] as const,
    list: (filters?: {
      goalId?: string;
      projectId?: string;
      milestoneId?: string;
      includeDeleted?: boolean;
    }) => [...queryKeys.tasks.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.tasks.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.tasks.details(), id] as const,
  },
  habits: {
    all: ['habits'] as const,
    lists: () => [...queryKeys.habits.all, 'list'] as const,
    list: (filters?: { includeDeleted?: boolean }) =>
      [...queryKeys.habits.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.habits.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.habits.details(), id] as const,
    completions: (habitId: string) => [...queryKeys.habits.detail(habitId), 'completions'] as const,
  },
  routines: {
    all: ['routines'] as const,
    lists: () => [...queryKeys.routines.all, 'list'] as const,
    list: (filters?: { includeDeleted?: boolean }) =>
      [...queryKeys.routines.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.routines.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.routines.details(), id] as const,
    steps: (routineId: string) => [...queryKeys.routines.detail(routineId), 'steps'] as const,
    completions: (routineId: string, date?: string) =>
      [...queryKeys.routines.detail(routineId), 'completions', date ?? 'today'] as const,
  },
  calendarEvents: {
    all: ['calendarEvents'] as const,
    lists: () => [...queryKeys.calendarEvents.all, 'list'] as const,
    list: (filters?: { startAt?: string; endAt?: string; includeDeleted?: boolean }) =>
      [...queryKeys.calendarEvents.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.calendarEvents.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.calendarEvents.details(), id] as const,
  },
  notes: {
    all: ['notes'] as const,
    lists: () => [...queryKeys.notes.all, 'list'] as const,
    list: (filters?: {
      goalId?: string;
      projectId?: string;
      taskId?: string;
      includeDeleted?: boolean;
    }) => [...queryKeys.notes.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.notes.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.notes.details(), id] as const,
  },
  fileAssets: {
    all: ['fileAssets'] as const,
    lists: () => [...queryKeys.fileAssets.all, 'list'] as const,
    list: (filters?: { includeDeleted?: boolean }) =>
      [...queryKeys.fileAssets.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.fileAssets.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.fileAssets.details(), id] as const,
  },
  activityLog: {
    all: ['activityLog'] as const,
    lists: () => [...queryKeys.activityLog.all, 'list'] as const,
    list: (filters?: { resourceType?: string; resourceId?: string }) =>
      [...queryKeys.activityLog.lists(), filters ?? {}] as const,
  },
  drafts: {
    all: ['drafts'] as const,
    lists: () => [...queryKeys.drafts.all, 'list'] as const,
    list: (filters?: { status?: string; includeDeleted?: boolean }) =>
      [...queryKeys.drafts.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.drafts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.drafts.details(), id] as const,
    entities: (draftId: string) => [...queryKeys.drafts.detail(draftId), 'entities'] as const,
  },
  approvedPlan: {
    all: ['approvedPlan'] as const,
    summary: (options: { goalId: string; draftId?: string }) =>
      [...queryKeys.approvedPlan.all, 'summary', options] as const,
    firstStep: (goalId: string, draftId?: string) =>
      [...queryKeys.approvedPlan.all, 'firstStep', goalId, draftId ?? null] as const,
    firstProject: (goalId: string) =>
      [...queryKeys.approvedPlan.all, 'firstProject', goalId] as const,
  },
  today: {
    all: ['today'] as const,
    screen: () => [...queryKeys.today.all, 'screen'] as const,
  },
  missedTasks: {
    all: ['missedTasks'] as const,
    count: () => [...queryKeys.missedTasks.all, 'count'] as const,
  },
  calendar: {
    all: ['calendar'] as const,
    items: (filters: Record<string, unknown>) => [...queryKeys.calendar.all, 'items', filters] as const,
  },
} as const;
