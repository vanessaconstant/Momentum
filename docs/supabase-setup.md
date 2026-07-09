# Supabase Setup

Phase 4 adds authentication and a `profiles` table. Apply the migration to your Supabase project before testing sign-up.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. Copy your **Project URL** and **anon public** key from **Settings → API**.

## 2. Configure environment variables

```bash
cp .env.example .env
```

Set in `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

Restart Metro after changes:

```bash
npx expo start --clear
```

Never commit `.env`. See [environment-variables.md](./environment-variables.md).

## 3. Run migrations

Run all migration files **in order** in the Supabase SQL Editor:

1. `supabase/migrations/20250709000000_profiles.sql` (Phase 4)
2. `supabase/migrations/20250709000001_production_enums_functions.sql` (Phase 5)
3. `supabase/migrations/20250709000002_production_tables.sql` (Phase 5)
4. `supabase/migrations/20250709000003_production_rls.sql` (Phase 5)
5. `supabase/migrations/20250709000004_draft_enums_functions.sql` (Phase 6)
6. `supabase/migrations/20250709000005_draft_tables.sql` (Phase 6)
7. `supabase/migrations/20250709000006_draft_rls.sql` (Phase 6)
8. `supabase/migrations/20250709000007_approve_plan.sql` (Phase 13)
9. `supabase/migrations/20250709000008_habit_routine_completions.sql` (Phase 16)
10. `supabase/migrations/20250709000009_didnt_get_done.sql` (Didn't Get Done)

Or with Supabase CLI:

```bash
supabase link --project-ref your-project-ref
supabase db push
```

See [Database Schema](database-schema.md) for table relationships, progress rules, and RLS details.

## 4. Email auth settings

For development, you may disable email confirmation:

**Authentication → Providers → Email → Confirm email** → off

With confirmation enabled, users must verify email before a session is created. The sign-up screen will show a message to check email.

## What the migration creates

| Object | Purpose |
| --- | --- |
| `profiles` table | `id`, `display_name`, `avatar_url`, timestamps |
| `handle_new_user()` trigger | Creates a profile row on sign-up |
| RLS policies | Users can only read/update/insert their own profile |

## Verifying RLS

1. Sign up as User A — a profile row should appear in **Table Editor → profiles**.
2. Sign up as User B — each user should only see their own profile from the app.
3. User A cannot query User B's profile (enforced by RLS).

## Phase 4 scope

- Email + password auth
- Session persistence via AsyncStorage
- Protected navigation
- `profiles` table

## Phase 5 scope

- Production tables: goals, projects, milestones, tasks, habits, routines, routine_steps, calendar_events, notes, file_assets, activity_log
- RLS on all tables
- Soft delete via `deleted_at`
- See [Database Schema](database-schema.md)

Goals, projects, and tasks **client UI** are not built yet — prototype screens still use mock data.

## Phase 10 — Edge Functions

Deploy the discovery questions function:

```bash
supabase functions deploy generate-discovery-questions
```

The function `generate-discovery-questions`:
- Requires a valid user JWT (same session as the mobile app)
- Input: `{ draft_id, dream_text, dream_category? }`
- Returns structured JSON: `{ domain, questions: [...] }` (3–7 questions)

If the function is unavailable, the app falls back to local domain-based questions automatically.

## Phase 11 — Plan generation

Deploy the AI planner function:

```bash
supabase functions deploy generate-plan
```

The function `generate-plan`:
- Requires a valid user JWT (same session as the mobile app)
- Input: `{ draft_id, dream_text, dream_category?, raw_discovery_answers? }`
- Returns structured JSON: `{ goal, projects, milestones, tasks, habits, routines, routine_steps, first_week_calendar_events }`

The Building Plan screen invokes this function, validates the response with Zod, and saves rows into draft tables only. On success, `plan_drafts.current_step` is set to `review_ready` and the user is routed to Review Plan.

## Phase 13 — Plan approval

Run the approval migration in the SQL Editor (or `supabase db push`):

8. `supabase/migrations/20250709000007_approve_plan.sql`

Deploy the approval function:

```bash
supabase functions deploy approve-plan
```

The function `approve-plan`:
- Requires a valid user JWT
- Input: `{ draft_id }`
- Loads and validates the full draft (`current_step = review_ready`, goal exists, not already approved)
- Calls `approve_plan_transaction` RPC inside a database transaction
- Creates production rows, writes `draft_to_production_map` lineage, sets `plan_drafts.status = approved`
- Returns `{ success: true, goal_id, project_count, milestone_count, task_count }` or a structured error

The mobile app **never inserts production rows directly** — approval is Edge Function + RPC only.

## Phase 16 — Habits + routines

Run the completion migration:

9. `supabase/migrations/20250709000008_habit_routine_completions.sql`

This adds:
- `habit_completions` — daily habit completion history
- `routine_step_completions` — per-step routine progress for a given day
- `habits.frequency_config` — optional custom schedule JSON

Habit and routine completion updates streaks and momentum only. Goal/project percentages remain milestone-based.

## Didn't Get Done

Run the missed-task migration:

10. `supabase/migrations/20250709000009_didnt_get_done.sql`

This adds:
- `tasks.scheduled_time`, `missed_at`, `missed_status`, `missed_resolved_at`, `missed_resolution`
- `later` and `backlog` task statuses

Unresolved missed tasks stay visible on Today until the user completes, reschedules, moves, or deletes them. Copy stays factual and neutral.

## Phase 17 — Calendar

The Calendar tab uses production data with Day, Week, and Month views. Filters persist across views. Calendar state (view, date, filters) is saved locally.

## Phase 6 scope

- Draft holding room: `plan_drafts` + 8 `draft_*` tables
- `temp_id` graph for AI plans before production UUIDs exist
- RLS on all draft tables
- Draft data isolated from production — no impact on Today/progress/calendar until approved
- See [Database Schema — Draft plan schema](database-schema.md#draft-plan-schema-phase-6)
