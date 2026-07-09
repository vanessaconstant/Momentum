# Database Schema

Production schema for approved user data. Draft plan tables (Phase 6) hold AI-generated plans until the user approves them.

All tables live in the `public` schema. Every table is scoped by `user_id` and protected with Row Level Security (RLS).

## Migration files

Run in order in Supabase SQL Editor (or via `supabase db push`):

| File | Contents |
| --- | --- |
| `20250709000000_profiles.sql` | Profiles + auth trigger (Phase 4) |
| `20250709000001_production_enums_functions.sql` | Enums, `set_updated_at`, validation triggers |
| `20250709000002_production_tables.sql` | All production tables + indexes |
| `20250709000003_production_rls.sql` | RLS policies on every production table |
| `20250709000004_draft_enums_functions.sql` | Draft enums, temp_id validation triggers (Phase 6) |
| `20250709000005_draft_tables.sql` | Draft plan tables + indexes (Phase 6) |
| `20250709000006_draft_rls.sql` | RLS policies on every draft table (Phase 6) |

## Standard columns

Every production table includes:

| Column | Type | Purpose |
| --- | --- | --- |
| `id` | `uuid` | Primary key, `gen_random_uuid()` |
| `user_id` | `uuid` | Owner, references `auth.users(id)` |
| `created_at` | `timestamptz` | Row creation time |
| `updated_at` | `timestamptz` | Last modification (auto-updated via trigger) |
| `deleted_at` | `timestamptz` | Soft delete timestamp (`null` = active) |

`profiles` uses `id` as the user id (no separate `user_id` column).

## Entity relationships

```
auth.users
    └── profiles (1:1)
    └── goals (1:many)
            └── projects (1:many)
                    └── milestones (1:many)
                            └── tasks (optional link)
            └── tasks (optional direct link)
            └── habits (optional support link)
            └── notes (optional attach)
            └── file_assets (optional attach)
    └── tasks (standalone inbox items)
    └── habits
    └── routines (1:many)
            └── routine_steps (1:many)
    └── calendar_events
            ├── task_id (optional)
            ├── habit_id (optional)
            ├── routine_id (optional)
            └── or standalone event
    └── notes
    └── file_assets
    └── activity_log
```

### Hierarchy

- **Goals** set direction. A goal has many **projects**.
- **Projects** belong to exactly one goal. A project has many **milestones** and **tasks**.
- **Milestones** belong to exactly one project. They are the **only** source of goal and project progress.
- **Tasks** can be standalone (inbox) or linked to `goal_id`, `project_id`, and/or `milestone_id`.
- **Habits** may optionally reference a goal or project for context but **do not** change goal progress.
- **Routines** group ordered **routine_steps** (checklist items).
- **Calendar events** schedule execution — they reference a task, habit, routine, or stand alone as an event.
- **Notes** and **file_assets** optionally attach to goals, projects, milestones, tasks, habits, or routines.
- **Activity log** records user actions and system events as an audit trail.

## Enums

| Enum | Values |
| --- | --- |
| `goal_status` | `active`, `paused`, `completed`, `archived` |
| `project_status` | `active`, `paused`, `completed`, `archived` |
| `milestone_type` | `checkbox`, `number`, `money`, `weight`, `percentage`, `date`, `count` |
| `milestone_status` | `not_started`, `in_progress`, `completed`, `skipped` |
| `task_status` | `inbox`, `scheduled`, `in_progress`, `completed`, `moved`, `removed` |
| `task_priority` | `low`, `medium`, `high` |
| `habit_frequency` | `daily`, `weekly`, `custom` |
| `calendar_event_type` | `task`, `habit`, `routine`, `event` |
| `note_visibility` | `private` |
| `activity_type` | `created`, `updated`, `completed`, `moved`, `rescheduled`, `deleted`, `restored`, `milestone_updated`, `plan_approved` |

## Progress calculation rules

Progress is **not stored** on `goals` or `projects`. It is **calculated at read time** from milestone data.

### Goal progress

```
goal_progress = weighted_average(milestone_completion, weight)
```

Across all milestones in all projects under the goal:

- Each milestone contributes based on its `weight` (default `1`).
- For numeric milestones: `current_value / target_value` (capped at 1.0).
- For checkbox milestones: `1.0` if `status = completed`, else `0.0`.
- Skipped milestones are excluded from the denominator.

### Project progress

Same formula, scoped to milestones within that project only.

### What does NOT affect progress

- Completing a **task** does not directly increase goal or project percentage.
- Completing a **habit** does not affect goal or project percentage.
- **Routine** step completion does not affect goal percentage.

Tasks may *support* milestone completion (e.g., "Write 2 actor profiles" moves a pages milestone forward), but progress updates happen when the **milestone's `current_value` or `status`** changes — not when an arbitrary task is checked off.

This matches [Product Principle 3](../product-principles.md): progress comes from milestones, not random task completion.

## Habits and momentum

Habits track recurring behaviors with `current_streak` and `best_streak`. They may optionally link to a `goal_id` or `project_id` for narrative context (e.g., "Drink water" supports Health & Fitness).

Habits build **momentum** — a separate axis from goal progress percentage. A user can maintain strong habit streaks while a goal milestone is still open.

**Habit completion history** is not in this migration. A `habit_completions` table will be added in a future phase for streak calculation and calendar backfill.

## Standalone tasks

Tasks with no `goal_id`, `project_id`, or `milestone_id` live in the **inbox** (`status = inbox`). They represent capture items, admin work, or one-off actions that do not map to a strategic goal.

A task can later be linked to a goal/project/milestone without retroactively changing goal progress unless a milestone is updated.

## Calendar events

`calendar_events` are the execution layer ([Product Principle 6](../product-principles.md)).

| `event_type` | Required reference | Description |
| --- | --- | --- |
| `task` | `task_id` | Scheduled work block for a task |
| `habit` | `habit_id` | Scheduled habit window |
| `routine` | `routine_id` | Morning/night routine block |
| `event` | none | Standalone calendar event (lunch, appointment) |

At most one of `task_id`, `habit_id`, `routine_id` may be set. Enforced by database trigger.

### Reschedule metadata

When an event is moved:

- `moved_from_start_at` / `moved_from_end_at` — previous times
- `rescheduled_at` — when the move happened

Supports factual, non-shaming copy: "Moved from May 26" rather than "You missed this."

## Soft delete strategy

Rows are never hard-deleted in normal app flows. Instead:

```sql
update goals set deleted_at = now() where id = $1 and user_id = auth.uid();
```

### Query pattern

Active rows only:

```sql
select * from goals
where user_id = auth.uid()
  and deleted_at is null;
```

### Restore

```sql
update goals set deleted_at = null where id = $1 and user_id = auth.uid();
```

Log a `restored` entry in `activity_log`.

### Why soft delete

Aligns with [Product Principle 4](../product-principles.md): unfinished work stays visible until the user acts. Soft delete is a deliberate user action, not silent removal.

RLS allows users to `select` and `update` their own rows regardless of `deleted_at`, so restore flows work without special policies.

## Row Level Security

Every table has RLS enabled with four policies:

- **SELECT** — `auth.uid() = user_id`
- **INSERT** — `auth.uid() = user_id`
- **UPDATE** — `auth.uid() = user_id`
- **DELETE** — `auth.uid() = user_id`

No user can read or modify another user's data. Child-table triggers additionally verify that referenced parent rows belong to the same `user_id`.

## Activity log

Append-oriented audit trail for meaningful actions:

| Column | Purpose |
| --- | --- |
| `activity_type` | What happened (enum) |
| `resource_type` | Table name (`goals`, `tasks`, etc.) |
| `resource_id` | Affected row id |
| `description` | Human-readable summary |
| `metadata` | JSON payload for extra context |

Written by application code when users complete, move, reschedule, or approve plans. Draft AI operations write to `draft_*` tables only — `plan_approved` is logged when a draft is promoted to production.

## Indexes

Indexes are created for:

- `user_id` on every table
- All foreign key columns
- `deleted_at` (partial, `where deleted_at is null`)
- Status fields (`goal_status`, `task_status`, `milestone_status`, etc.)
- Scheduling columns (`scheduled_for`, `due_at`, `start_at`, `due_date`)
- `sort_order` where ordering matters

## What is NOT in Phase 5

| Excluded | Planned for |
| --- | --- |
| `habit_completions` | Habit streak history |
| Goal/project `progress` cache columns | Optional performance optimization later |
| Storage bucket policies for `file_assets` | File upload phase |
| Edge Functions | AI orchestration phase |

---

# Draft plan schema (Phase 6)

The **draft world** is a holding room for AI-generated plans. Nothing in draft tables affects production data, Today screen, calendar, habits, streaks, or goal percentages until the user explicitly approves.

## Draft world vs production world

| | Draft world | Production world |
| --- | --- | --- |
| **Purpose** | Review, edit, regenerate, reject | Live user data |
| **Relationships** | `temp_id` / `parent_temp_id` text graph | UUID foreign keys |
| **Progress** | Not calculated | Calculated from milestones |
| **Today / Calendar** | Not queried | Source of truth |
| **AI writes** | Yes (draft tables only) | No (approval flow only) |
| **User approval** | Required to promote | N/A |

There are **no foreign keys** from draft child tables to production tables (`goals`, `projects`, etc.). Production records do not exist at draft time.

## Why `temp_id` exists

When the AI generates a plan, entities do not have production UUIDs yet. The AI assigns stable string identifiers (`temp_id`) within a `plan_drafts` session:

```
plan_drafts (id: abc-123)
  draft_goals      temp_id: "goal-1"
  draft_projects   temp_id: "proj-1",  parent_temp_id: "goal-1"
  draft_milestones temp_id: "ms-1",    parent_temp_id: "proj-1"
  draft_tasks      temp_id: "task-1",   project_temp_id: "proj-1"
```

`temp_id` is unique per `draft_id` (enforced by `unique (draft_id, temp_id)`). On approval, the application maps each `temp_id` to a new production UUID and rewrites relationships using real foreign keys.

## Draft entity relationships

```
plan_drafts
    └── draft_goals
            └── draft_projects (parent_temp_id → goal)
                    └── draft_milestones (parent_temp_id → project)
                            └── draft_tasks (milestone_temp_id optional)
            └── draft_tasks (goal_temp_id / project_temp_id optional)
            └── draft_habits (goal_temp_id / project_temp_id optional)
    └── draft_routines
            └── draft_routine_steps (parent_temp_id → routine)
    └── draft_calendar_events
            ├── task_temp_id (optional)
            ├── habit_temp_id (optional)
            ├── routine_temp_id (optional)
            └── or standalone event
```

## Standard draft columns

Every draft child table includes:

| Column | Purpose |
| --- | --- |
| `draft_id` | Parent `plan_drafts` row |
| `user_id` | Owner (must match `plan_drafts.user_id`) |
| `temp_id` | Stable AI/client identifier within the draft |
| `parent_temp_id` | Parent entity temp_id (where hierarchy applies) |
| `sort_order` | Display ordering |
| `ai_generated` | `true` if untouched AI output |
| `user_edited` | `true` after user modifies the row |
| `status` | Row lifecycle within draft (default `'draft'`) |
| `raw_ai_payload` | Original AI JSON for this entity |
| `deleted_at` | Soft delete |

`plan_drafts` is the root — it has `user_id` but no `draft_id` or `temp_id`.

## plan_drafts

| Column | Purpose |
| --- | --- |
| `dream_text` | User's dream input |
| `dream_category` | Optional category label |
| `status` | `draft`, `reviewing`, `approved`, `rejected`, `archived` |
| `current_step` | Dream Builder step (for resume) |
| `raw_discovery_answers` | Discovery Q&A JSON |
| `raw_ai_payload` | Full AI response for the session |
| `approved_at` | Set when user approves |

## AI creates drafts only

Per [Product Principle 1](../product-principles.md), the AI **never writes directly to production tables**. All AI output lands in `plan_drafts` and `draft_*` tables. The user reviews, edits, regenerates, or deletes before approval.

## Drafts do not affect live data

Until `plan_drafts.status = 'approved'` and the approval transaction completes:

- **Today screen** queries production `tasks` and `calendar_events` only — not draft tables.
- **Goal percentages** are calculated from production `milestones` only.
- **Habit streaks** read production `habits` only.
- **Calendar** shows production `calendar_events` only.

Draft calendar events and tasks are invisible to the live app.

## Approval: draft → production

Approval runs through the **`approve-plan` Edge Function** and the **`approve_plan_transaction` RPC** (Phase 13). The mobile app never inserts production rows directly.

1. User taps **Approve Plan** on the reviewed draft.
2. App calls `approve-plan` with `{ draft_id }`.
3. Edge Function loads the full draft, validates `current_step = review_ready`, goal exists, and no prior approval.
4. RPC runs in a single database transaction:
   - Inserts production rows in dependency order
   - Writes `draft_to_production_map` for every entity (`draft_id`, `entity_type`, `temp_id`, `production_id`)
   - Sets `plan_drafts.status = 'approved'` and `approved_at = now()`
   - Appends `plan_approved` to `activity_log`
5. On any failure, the transaction rolls back — no partial production data.
6. App navigates to Congratulations with `goal_id`.

Draft rows are retained for audit. Lineage is permanent in `draft_to_production_map`.

## Draft RLS

Same pattern as production: `auth.uid() = user_id` for select, insert, update, delete on all 9 draft tables. Child triggers verify `draft_id` belongs to the same user.

## What is NOT in Phase 6

| Excluded | Planned for |
| --- | --- |
| Approval Edge Function / service | Phase after Dream Builder wiring |
| AI API calls | AI orchestration phase |
| UI for draft review | Client integration phase |
| Writing drafts into production | Approval transaction phase |

## TypeScript types

Database types for the mobile app will be generated in a future phase (`supabase gen types`). Phase 6 is SQL migrations and documentation only — no UI or client code changes.
