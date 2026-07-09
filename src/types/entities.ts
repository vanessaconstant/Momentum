import type { Enums, Tables, TablesInsert, TablesUpdate } from './supabase';

// Production entities
export type Goal = Tables<'goals'>;
export type GoalInsert = TablesInsert<'goals'>;
export type GoalUpdate = TablesUpdate<'goals'>;

export type Project = Tables<'projects'>;
export type ProjectInsert = TablesInsert<'projects'>;
export type ProjectUpdate = TablesUpdate<'projects'>;

export type Milestone = Tables<'milestones'>;
export type MilestoneInsert = TablesInsert<'milestones'>;
export type MilestoneUpdate = TablesUpdate<'milestones'>;

export type Task = Tables<'tasks'>;
export type TaskInsert = TablesInsert<'tasks'>;
export type TaskUpdate = TablesUpdate<'tasks'>;

export type Habit = Tables<'habits'>;
export type HabitInsert = TablesInsert<'habits'>;
export type HabitUpdate = TablesUpdate<'habits'>;

export type HabitCompletion = Tables<'habit_completions'>;
export type RoutineStepCompletion = Tables<'routine_step_completions'>;

export type Routine = Tables<'routines'>;
export type RoutineInsert = TablesInsert<'routines'>;
export type RoutineUpdate = TablesUpdate<'routines'>;

export type RoutineStep = Tables<'routine_steps'>;
export type RoutineStepInsert = TablesInsert<'routine_steps'>;
export type RoutineStepUpdate = TablesUpdate<'routine_steps'>;

export type CalendarEvent = Tables<'calendar_events'>;
export type CalendarEventInsert = TablesInsert<'calendar_events'>;
export type CalendarEventUpdate = TablesUpdate<'calendar_events'>;

export type Note = Tables<'notes'>;
export type NoteInsert = TablesInsert<'notes'>;
export type NoteUpdate = TablesUpdate<'notes'>;

export type FileAsset = Tables<'file_assets'>;
export type FileAssetInsert = TablesInsert<'file_assets'>;
export type FileAssetUpdate = TablesUpdate<'file_assets'>;

export type ActivityLogEntry = Tables<'activity_log'>;
export type ActivityLogInsert = TablesInsert<'activity_log'>;
export type ActivityLogUpdate = TablesUpdate<'activity_log'>;

// Draft entities
export type PlanDraft = Tables<'plan_drafts'>;
export type PlanDraftInsert = TablesInsert<'plan_drafts'>;
export type PlanDraftUpdate = TablesUpdate<'plan_drafts'>;

export type DraftGoal = Tables<'draft_goals'>;
export type DraftGoalInsert = TablesInsert<'draft_goals'>;
export type DraftGoalUpdate = TablesUpdate<'draft_goals'>;

export type DraftProject = Tables<'draft_projects'>;
export type DraftProjectInsert = TablesInsert<'draft_projects'>;
export type DraftProjectUpdate = TablesUpdate<'draft_projects'>;

export type DraftMilestone = Tables<'draft_milestones'>;
export type DraftMilestoneInsert = TablesInsert<'draft_milestones'>;
export type DraftMilestoneUpdate = TablesUpdate<'draft_milestones'>;

export type DraftTask = Tables<'draft_tasks'>;
export type DraftTaskInsert = TablesInsert<'draft_tasks'>;
export type DraftTaskUpdate = TablesUpdate<'draft_tasks'>;

export type DraftHabit = Tables<'draft_habits'>;
export type DraftHabitInsert = TablesInsert<'draft_habits'>;
export type DraftHabitUpdate = TablesUpdate<'draft_habits'>;

export type DraftRoutine = Tables<'draft_routines'>;
export type DraftRoutineInsert = TablesInsert<'draft_routines'>;
export type DraftRoutineUpdate = TablesUpdate<'draft_routines'>;

export type DraftRoutineStep = Tables<'draft_routine_steps'>;
export type DraftRoutineStepInsert = TablesInsert<'draft_routine_steps'>;
export type DraftRoutineStepUpdate = TablesUpdate<'draft_routine_steps'>;

export type DraftCalendarEvent = Tables<'draft_calendar_events'>;
export type DraftCalendarEventInsert = TablesInsert<'draft_calendar_events'>;
export type DraftCalendarEventUpdate = TablesUpdate<'draft_calendar_events'>;

// Enum re-exports
export type GoalStatus = Enums<'goal_status'>;
export type ProjectStatus = Enums<'project_status'>;
export type MilestoneType = Enums<'milestone_type'>;
export type MilestoneStatus = Enums<'milestone_status'>;
export type TaskStatus = Enums<'task_status'>;
export type TaskPriority = Enums<'task_priority'>;
export type HabitFrequency = Enums<'habit_frequency'>;
export type CalendarEventType = Enums<'calendar_event_type'>;
export type NoteVisibility = Enums<'note_visibility'>;
export type ActivityType = Enums<'activity_type'>;
export type PlanDraftStatus = Enums<'plan_draft_status'>;
