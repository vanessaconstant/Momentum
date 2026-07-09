/**
 * Supabase database types.
 * Generated from migration schema (Phases 4–6).
 * Regenerate when schema changes: `npx supabase gen types typescript --linked > src/types/supabase.ts`
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          status: Database['public']['Enums']['goal_status'];
          sort_order: number;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status?: Database['public']['Enums']['goal_status'];
          sort_order?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          status?: Database['public']['Enums']['goal_status'];
          sort_order?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'goals_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string;
          title: string;
          description: string | null;
          status: Database['public']['Enums']['project_status'];
          sort_order: number;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          goal_id: string;
          title: string;
          description?: string | null;
          status?: Database['public']['Enums']['project_status'];
          sort_order?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          goal_id?: string;
          title?: string;
          description?: string | null;
          status?: Database['public']['Enums']['project_status'];
          sort_order?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'projects_goal_id_fkey';
            columns: ['goal_id'];
            isOneToOne: false;
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'projects_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      milestones: {
        Row: {
          id: string;
          user_id: string;
          project_id: string;
          title: string;
          description: string | null;
          milestone_type: Database['public']['Enums']['milestone_type'];
          status: Database['public']['Enums']['milestone_status'];
          start_value: number | null;
          current_value: number | null;
          target_value: number | null;
          unit: string | null;
          weight: number;
          due_date: string | null;
          completed_at: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          project_id: string;
          title: string;
          description?: string | null;
          milestone_type?: Database['public']['Enums']['milestone_type'];
          status?: Database['public']['Enums']['milestone_status'];
          start_value?: number | null;
          current_value?: number | null;
          target_value?: number | null;
          unit?: string | null;
          weight?: number;
          due_date?: string | null;
          completed_at?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          project_id?: string;
          title?: string;
          description?: string | null;
          milestone_type?: Database['public']['Enums']['milestone_type'];
          status?: Database['public']['Enums']['milestone_status'];
          start_value?: number | null;
          current_value?: number | null;
          target_value?: number | null;
          unit?: string | null;
          weight?: number;
          due_date?: string | null;
          completed_at?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'milestones_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'milestones_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          status: Database['public']['Enums']['task_status'];
          priority: Database['public']['Enums']['task_priority'];
          goal_id: string | null;
          project_id: string | null;
          milestone_id: string | null;
          estimated_minutes: number | null;
          scheduled_for: string | null;
          scheduled_time: string | null;
          due_at: string | null;
          completed_at: string | null;
          moved_from_date: string | null;
          missed_at: string | null;
          missed_status: string | null;
          missed_resolved_at: string | null;
          missed_resolution: string | null;
          category: string | null;
          icon_key: string | null;
          icon_color: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status?: Database['public']['Enums']['task_status'];
          priority?: Database['public']['Enums']['task_priority'];
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          estimated_minutes?: number | null;
          scheduled_for?: string | null;
          scheduled_time?: string | null;
          due_at?: string | null;
          completed_at?: string | null;
          moved_from_date?: string | null;
          missed_at?: string | null;
          missed_status?: string | null;
          missed_resolved_at?: string | null;
          missed_resolution?: string | null;
          category?: string | null;
          icon_key?: string | null;
          icon_color?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          status?: Database['public']['Enums']['task_status'];
          priority?: Database['public']['Enums']['task_priority'];
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          estimated_minutes?: number | null;
          scheduled_for?: string | null;
          scheduled_time?: string | null;
          due_at?: string | null;
          completed_at?: string | null;
          moved_from_date?: string | null;
          missed_at?: string | null;
          missed_status?: string | null;
          missed_resolved_at?: string | null;
          missed_resolution?: string | null;
          category?: string | null;
          icon_key?: string | null;
          icon_color?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'tasks_goal_id_fkey';
            columns: ['goal_id'];
            isOneToOne: false;
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_milestone_id_fkey';
            columns: ['milestone_id'];
            isOneToOne: false;
            referencedRelation: 'milestones';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          frequency: Database['public']['Enums']['habit_frequency'];
          frequency_config: Json | null;
          goal_id: string | null;
          project_id: string | null;
          current_streak: number;
          best_streak: number;
          sort_order: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          frequency?: Database['public']['Enums']['habit_frequency'];
          frequency_config?: Json | null;
          goal_id?: string | null;
          project_id?: string | null;
          current_streak?: number;
          best_streak?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          frequency?: Database['public']['Enums']['habit_frequency'];
          frequency_config?: Json | null;
          goal_id?: string | null;
          project_id?: string | null;
          current_streak?: number;
          best_streak?: number;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'habits_goal_id_fkey';
            columns: ['goal_id'];
            isOneToOne: false;
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'habits_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'habits_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      habit_completions: {
        Row: {
          id: string;
          user_id: string;
          habit_id: string;
          completed_on: string;
          completed_at: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          habit_id: string;
          completed_on: string;
          completed_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          habit_id?: string;
          completed_on?: string;
          completed_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'habit_completions_habit_id_fkey';
            columns: ['habit_id'];
            isOneToOne: false;
            referencedRelation: 'habits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'habit_completions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      routines: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'routines_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      routine_steps: {
        Row: {
          id: string;
          user_id: string;
          routine_id: string;
          title: string;
          description: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          routine_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          routine_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'routine_steps_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'routine_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      routine_step_completions: {
        Row: {
          id: string;
          user_id: string;
          routine_id: string;
          routine_step_id: string;
          completed_on: string;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          routine_id: string;
          routine_step_id: string;
          completed_on: string;
          completed_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          routine_id?: string;
          routine_step_id?: string;
          completed_on?: string;
          completed_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'routine_step_completions_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'routine_step_completions_routine_step_id_fkey';
            columns: ['routine_step_id'];
            isOneToOne: false;
            referencedRelation: 'routine_steps';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'routine_step_completions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      calendar_events: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          notes: string | null;
          event_type: Database['public']['Enums']['calendar_event_type'];
          start_at: string;
          end_at: string | null;
          all_day: boolean;
          task_id: string | null;
          habit_id: string | null;
          routine_id: string | null;
          moved_from_start_at: string | null;
          moved_from_end_at: string | null;
          rescheduled_at: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          notes?: string | null;
          event_type?: Database['public']['Enums']['calendar_event_type'];
          start_at: string;
          end_at?: string | null;
          all_day?: boolean;
          task_id?: string | null;
          habit_id?: string | null;
          routine_id?: string | null;
          moved_from_start_at?: string | null;
          moved_from_end_at?: string | null;
          rescheduled_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          notes?: string | null;
          event_type?: Database['public']['Enums']['calendar_event_type'];
          start_at?: string;
          end_at?: string | null;
          all_day?: boolean;
          task_id?: string | null;
          habit_id?: string | null;
          routine_id?: string | null;
          moved_from_start_at?: string | null;
          moved_from_end_at?: string | null;
          rescheduled_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'calendar_events_habit_id_fkey';
            columns: ['habit_id'];
            isOneToOne: false;
            referencedRelation: 'habits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'calendar_events_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'calendar_events_task_id_fkey';
            columns: ['task_id'];
            isOneToOne: false;
            referencedRelation: 'tasks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'calendar_events_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string | null;
          visibility: Database['public']['Enums']['note_visibility'];
          goal_id: string | null;
          project_id: string | null;
          milestone_id: string | null;
          task_id: string | null;
          habit_id: string | null;
          routine_id: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body?: string | null;
          visibility?: Database['public']['Enums']['note_visibility'];
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          task_id?: string | null;
          habit_id?: string | null;
          routine_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          body?: string | null;
          visibility?: Database['public']['Enums']['note_visibility'];
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          task_id?: string | null;
          habit_id?: string | null;
          routine_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'notes_goal_id_fkey';
            columns: ['goal_id'];
            isOneToOne: false;
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_habit_id_fkey';
            columns: ['habit_id'];
            isOneToOne: false;
            referencedRelation: 'habits';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_milestone_id_fkey';
            columns: ['milestone_id'];
            isOneToOne: false;
            referencedRelation: 'milestones';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_task_id_fkey';
            columns: ['task_id'];
            isOneToOne: false;
            referencedRelation: 'tasks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      file_assets: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          storage_path: string;
          mime_type: string | null;
          size_bytes: number | null;
          goal_id: string | null;
          project_id: string | null;
          milestone_id: string | null;
          task_id: string | null;
          note_id: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          storage_path: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          task_id?: string | null;
          note_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          storage_path?: string;
          mime_type?: string | null;
          size_bytes?: number | null;
          goal_id?: string | null;
          project_id?: string | null;
          milestone_id?: string | null;
          task_id?: string | null;
          note_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'file_assets_goal_id_fkey';
            columns: ['goal_id'];
            isOneToOne: false;
            referencedRelation: 'goals';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_assets_milestone_id_fkey';
            columns: ['milestone_id'];
            isOneToOne: false;
            referencedRelation: 'milestones';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_assets_note_id_fkey';
            columns: ['note_id'];
            isOneToOne: false;
            referencedRelation: 'notes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_assets_project_id_fkey';
            columns: ['project_id'];
            isOneToOne: false;
            referencedRelation: 'projects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_assets_task_id_fkey';
            columns: ['task_id'];
            isOneToOne: false;
            referencedRelation: 'tasks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_assets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      activity_log: {
        Row: {
          id: string;
          user_id: string;
          activity_type: Database['public']['Enums']['activity_type'];
          resource_type: string;
          resource_id: string | null;
          description: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          activity_type: Database['public']['Enums']['activity_type'];
          resource_type: string;
          resource_id?: string | null;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          activity_type?: Database['public']['Enums']['activity_type'];
          resource_type?: string;
          resource_id?: string | null;
          description?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'activity_log_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_to_production_map: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          entity_type: Database['public']['Enums']['draft_entity_type'];
          temp_id: string;
          production_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          entity_type: Database['public']['Enums']['draft_entity_type'];
          temp_id: string;
          production_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          entity_type?: Database['public']['Enums']['draft_entity_type'];
          temp_id?: string;
          production_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_to_production_map_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_to_production_map_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      plan_drafts: {
        Row: {
          id: string;
          user_id: string;
          dream_text: string;
          dream_category: string | null;
          status: Database['public']['Enums']['plan_draft_status'];
          current_step: string | null;
          raw_discovery_answers: Json | null;
          raw_ai_payload: Json | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          dream_text: string;
          dream_category?: string | null;
          status?: Database['public']['Enums']['plan_draft_status'];
          current_step?: string | null;
          raw_discovery_answers?: Json | null;
          raw_ai_payload?: Json | null;
          approved_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          dream_text?: string;
          dream_category?: string | null;
          status?: Database['public']['Enums']['plan_draft_status'];
          current_step?: string | null;
          raw_discovery_answers?: Json | null;
          raw_ai_payload?: Json | null;
          approved_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'plan_drafts_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_goals: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string | null;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          proposed_status: Database['public']['Enums']['goal_status'];
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['goal_status'];
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['goal_status'];
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_goals_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_goals_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_projects: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          proposed_status: Database['public']['Enums']['project_status'];
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['project_status'];
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['project_status'];
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_projects_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_projects_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_milestones: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          milestone_type: Database['public']['Enums']['milestone_type'];
          proposed_status: Database['public']['Enums']['milestone_status'];
          start_value: number | null;
          current_value: number | null;
          target_value: number | null;
          unit: string | null;
          weight: number;
          due_date: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          milestone_type?: Database['public']['Enums']['milestone_type'];
          proposed_status?: Database['public']['Enums']['milestone_status'];
          start_value?: number | null;
          current_value?: number | null;
          target_value?: number | null;
          unit?: string | null;
          weight?: number;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          milestone_type?: Database['public']['Enums']['milestone_type'];
          proposed_status?: Database['public']['Enums']['milestone_status'];
          start_value?: number | null;
          current_value?: number | null;
          target_value?: number | null;
          unit?: string | null;
          weight?: number;
          due_date?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_milestones_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_milestones_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_tasks: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string | null;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          proposed_status: Database['public']['Enums']['task_status'];
          priority: Database['public']['Enums']['task_priority'];
          goal_temp_id: string | null;
          project_temp_id: string | null;
          milestone_temp_id: string | null;
          estimated_minutes: number | null;
          scheduled_for: string | null;
          due_at: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['task_status'];
          priority?: Database['public']['Enums']['task_priority'];
          goal_temp_id?: string | null;
          project_temp_id?: string | null;
          milestone_temp_id?: string | null;
          estimated_minutes?: number | null;
          scheduled_for?: string | null;
          due_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          proposed_status?: Database['public']['Enums']['task_status'];
          priority?: Database['public']['Enums']['task_priority'];
          goal_temp_id?: string | null;
          project_temp_id?: string | null;
          milestone_temp_id?: string | null;
          estimated_minutes?: number | null;
          scheduled_for?: string | null;
          due_at?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_tasks_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_tasks_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_habits: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string | null;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          frequency: Database['public']['Enums']['habit_frequency'];
          goal_temp_id: string | null;
          project_temp_id: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          frequency?: Database['public']['Enums']['habit_frequency'];
          goal_temp_id?: string | null;
          project_temp_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          frequency?: Database['public']['Enums']['habit_frequency'];
          goal_temp_id?: string | null;
          project_temp_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_habits_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_habits_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_routines: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string | null;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_routines_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_routines_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_routine_steps: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          description: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_routine_steps_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_routine_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      draft_calendar_events: {
        Row: {
          id: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id: string | null;
          sort_order: number;
          ai_generated: boolean;
          user_edited: boolean;
          status: string;
          raw_ai_payload: Json | null;
          title: string;
          notes: string | null;
          event_type: Database['public']['Enums']['calendar_event_type'];
          start_at: string;
          end_at: string | null;
          all_day: boolean;
          task_temp_id: string | null;
          habit_temp_id: string | null;
          routine_temp_id: string | null;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
        };
        Insert: {
          id?: string;
          draft_id: string;
          user_id: string;
          temp_id: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title: string;
          notes?: string | null;
          event_type?: Database['public']['Enums']['calendar_event_type'];
          start_at: string;
          end_at?: string | null;
          all_day?: boolean;
          task_temp_id?: string | null;
          habit_temp_id?: string | null;
          routine_temp_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Update: {
          id?: string;
          draft_id?: string;
          user_id?: string;
          temp_id?: string;
          parent_temp_id?: string | null;
          sort_order?: number;
          ai_generated?: boolean;
          user_edited?: boolean;
          status?: string;
          raw_ai_payload?: Json | null;
          title?: string;
          notes?: string | null;
          event_type?: Database['public']['Enums']['calendar_event_type'];
          start_at?: string;
          end_at?: string | null;
          all_day?: boolean;
          task_temp_id?: string | null;
          habit_temp_id?: string | null;
          routine_temp_id?: string | null;
          created_at?: string;
          updated_at?: string;
          deleted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'draft_calendar_events_draft_id_fkey';
            columns: ['draft_id'];
            isOneToOne: false;
            referencedRelation: 'plan_drafts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'draft_calendar_events_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      goal_status: 'active' | 'paused' | 'completed' | 'archived';
      project_status: 'active' | 'paused' | 'completed' | 'archived';
      milestone_type: 'checkbox' | 'number' | 'money' | 'weight' | 'percentage' | 'date' | 'count';
      milestone_status: 'not_started' | 'in_progress' | 'completed' | 'skipped';
      task_status: 'inbox' | 'scheduled' | 'in_progress' | 'completed' | 'moved' | 'removed' | 'later' | 'backlog';
      task_priority: 'low' | 'medium' | 'high';
      habit_frequency: 'daily' | 'weekly' | 'custom';
      calendar_event_type: 'task' | 'habit' | 'routine' | 'event';
      draft_entity_type:
        | 'goal'
        | 'project'
        | 'milestone'
        | 'task'
        | 'habit'
        | 'routine'
        | 'routine_step'
        | 'calendar_event';
      note_visibility: 'private';
      activity_type:
        | 'created'
        | 'updated'
        | 'completed'
        | 'moved'
        | 'rescheduled'
        | 'deleted'
        | 'restored'
        | 'milestone_updated'
        | 'plan_approved';
      plan_draft_status: 'draft' | 'reviewing' | 'approved' | 'rejected' | 'archived';
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];

export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
