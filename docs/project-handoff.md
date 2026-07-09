# Momentum — Technical Project Handoff

**Purpose:** This document is a complete technical specification of the Momentum mobile app as built to date. A developer or AI agent with no prior context should be able to recreate the same product architecture, database, UI behavior, and feature set from this document plus the source code in this repository.

**Last updated:** July 2026  
**App version:** `0.1.0`  
**Platform lock:** Expo SDK 54 (do not upgrade without explicit decision)

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Tech Stack & Tooling](#2-tech-stack--tooling)
3. [Repository Structure](#3-repository-structure)
4. [Environment & Local Setup](#4-environment--local-setup)
5. [Application Bootstrap & Provider Tree](#5-application-bootstrap--provider-tree)
6. [Navigation & Routing](#6-navigation--routing)
7. [Design System & Theming](#7-design-system--theming)
8. [State Management](#8-state-management)
9. [Data Layer Architecture](#9-data-layer-architecture)
10. [Database Schema (Supabase)](#10-database-schema-supabase)
11. [Edge Functions & AI Flow](#11-edge-functions--ai-flow)
12. [Authentication](#12-authentication)
13. [Feature Specifications](#13-feature-specifications)
14. [Calendar Feature (Detailed)](#14-calendar-feature-detailed)
15. [Task System](#15-task-system)
16. [Today Screen](#16-today-screen)
17. [Reschedule System](#17-reschedule-system)
18. [Dream Builder / AI Onboarding](#18-dream-builder--ai-onboarding)
19. [Component Inventory](#19-component-inventory)
20. [Known Gaps & Mock Data](#20-known-gaps--mock-data)
21. [Rebuild Checklist for AI Agents](#21-rebuild-checklist-for-ai-agents)

---

## 1. Product Overview

### Mission

Momentum is an **AI-first mobile planning coach** that turns vague aspirations into realistic roadmaps and daily execution. Tagline: *"Turn dreams into realistic roadmaps and daily action."*

### Core Product Rules (Non-Negotiable)

These govern every feature. Full text in `docs/product-principles.md`.

| Rule | Implementation implication |
|------|---------------------------|
| AI creates drafts only | AI output lands in `draft_*` tables, never production until approved |
| User approves before production writes | `approve_plan_transaction` RPC atomically promotes draft → production |
| Progress from milestones, not random tasks | Goal progress computed from milestone completion weights in app logic |
| Unfinished work stays visible | Missed tasks (`didnt_get_done`), no auto-archive |
| No guilt/shame language | Neutral copy: "Didn't get done" not "You failed" |
| Calendar is execution | Goals set direction; calendar is where work is scheduled and done |
| Habits build momentum, not goal progress | Habits have streaks; they never advance milestone % |

### Primary User Journeys

1. **Sign up / sign in** → land on Today tab
2. **Dream Builder** → capture dream → AI discovery questions → AI plan draft → review → approve → first step
3. **Today** → see schedule, habits, routines, missed tasks, focus suggestion
4. **Tasks** → grouped list (today, coming soon, next week, etc.)
5. **Calendar** → day/week/month views with time-blocked execution
6. **Projects / Goals / Routines / Habits** → entity detail screens
7. **Create task** → modal form with scheduling, priority, icons
8. **Reschedule** → long-press any calendar/timeline item → global modal

---

## 2. Tech Stack & Tooling

### Locked Versions (`package.json`)

| Package | Version | Role |
|---------|---------|------|
| `expo` | `~54.0.0` | Dev server, native modules, Expo Go |
| `react` | `19.1.0` | UI runtime |
| `react-native` | `0.81.5` | Mobile platform |
| `expo-router` | `~6.0.0` | File-based navigation |
| `@supabase/supabase-js` | `^2.49.8` | Backend client |
| `@tanstack/react-query` | `^5.80.7` | Server state cache |
| `zustand` | `^5.0.5` | Client UI state |
| `zod` | `^3.25.56` | Runtime validation |
| `react-hook-form` | `^7.57.0` | Form state |
| `lucide-react-native` | `^1.24.0` | Task/category icons |
| `@expo/vector-icons` | `^15.0.3` | Ionicons throughout UI |
| `typescript` | `~5.9.2` | Strict mode enabled |

**Node:** `>=20.19.0`

### Scripts

```bash
npm start          # expo start
npm run ios        # iOS simulator
npm run android    # Android emulator
npm run lint       # expo lint
npm run typecheck  # tsc --noEmit
npm run gen:types  # regenerate src/types/supabase.ts from linked Supabase project
```

### Expo Config (`app.json`)

- **Name/slug:** Momentum / `momentum`
- **Scheme:** `momentum://`
- **Bundle IDs:** `com.momentum.app` (iOS + Android)
- **New Architecture:** enabled
- **Typed routes:** enabled (`experiments.typedRoutes: true`)
- **Plugins:** `expo-router`, `@react-native-community/datetimepicker`

### TypeScript Path Alias

```json
"@/*": ["./src/*"]
```

---

## 3. Repository Structure

```
Momentum/
├── app/                      # Expo Router screens (file = route)
│   ├── _layout.tsx           # Root providers + stack
│   ├── index.tsx             # Auth redirect
│   ├── (auth)/               # welcome, sign-in, sign-up
│   ├── (tabs)/               # today, projects, tasks, calendar (+ hidden tabs)
│   ├── task/                 # new (modal), [id], edit/[id]
│   ├── tasks/group/[group]    # expanded task group
│   ├── calendar/item/[type]/[id]
│   ├── project/[id], goal/[id], routine/[id]
│   ├── habit/[id], habit/new, habit/edit/[id]
│   ├── focus/timer
│   ├── dream/                # AI onboarding wizard (7 screens)
│   ├── quick-capture.tsx     # modal
│   └── design-system.tsx     # component preview
├── src/
│   ├── components/           # UI primitives + feature components (~128 files)
│   ├── features/dream/       # Dream wizard hooks/constants
│   ├── hooks/                # useAuth + queries/*
│   ├── lib/                  # Pure utilities (date, calendar, tasks, etc.)
│   ├── mocks/                # Prototype mock data (goals tab, etc.)
│   ├── providers/            # Theme, Auth, Query
│   ├── schemas/              # Zod validation schemas
│   ├── services/             # Supabase CRUD layer
│   ├── stores/               # Zustand stores
│   ├── styles/               # Design tokens + themes
│   └── types/                # TypeScript types + generated supabase.ts
├── supabase/
│   ├── migrations/           # 11 SQL migrations (ordered by timestamp)
│   └── functions/            # 3 Edge Functions
└── docs/                     # Product + technical documentation
```

---

## 4. Environment & Local Setup

### Required Environment Variables (`.env`)

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

Read via `src/lib/env.ts`. If not configured, app runs in **prototype mode** (skips auth gate, lands on Today).

### Bootstrap Steps

```bash
cp .env.example .env
npm install
npx expo start --clear
```

Scan QR with **Expo Go SDK 54**.

### Supabase Setup

1. Apply all migrations in `supabase/migrations/` in timestamp order
2. Deploy Edge Functions: `generate-discovery-questions`, `generate-plan`, `approve-plan`
3. Enable email auth in Supabase dashboard
4. Run `npm run gen:types` after schema changes

See `docs/supabase-setup.md` and `docs/environment-variables.md`.

---

## 5. Application Bootstrap & Provider Tree

**File:** `app/_layout.tsx`

```
ThemeProvider
  └── QueryProvider (TanStack Query)
        └── AuthProvider (Supabase session + profile)
              └── AuthGate (route guard)
                    └── RootStack (expo-router Stack)
                          └── RescheduleHost (global modal, sibling to stack)
```

- `StatusBar` style follows `theme.isDark`
- All screens: `headerShown: false`
- Global reschedule modal mounted once at root

---

## 6. Navigation & Routing

### Auth Redirect (`app/index.tsx`)

| Condition | Destination |
|-----------|-------------|
| Authenticated | `/(tabs)/today` |
| Not authenticated | `/(auth)/welcome` |

### Auth Gate (`AuthGate`)

| Condition | Behavior |
|-----------|----------|
| Loading + configured | Show `AuthLoadingScreen` |
| Not configured | Prototype mode → allow all routes, redirect away from auth to Today |
| No session, outside `(auth)` | Redirect to welcome |
| Session inside `(auth)` | Redirect to Today |

### Tab Bar (`app/(tabs)/_layout.tsx`)

Custom `AppTabBarWithFab` — not default React Navigation tabs.

**Visible tabs (left to right):**

| Tab | Route | Label | Notes |
|-----|-------|-------|-------|
| Today | `today` | *(empty — icon only)* | Badge shows missed task count |
| Projects | `projects` | "Projects" | |
| *(FAB)* | — | Center create button | Opens `CreateMenu` sheet |
| Tasks | `tasks` | "Tasks" | |
| Calendar | `calendar` | "Calendar" | |

**Hidden tabs** (`href: null`): `goals`, `focus`, `more`, `progress` — reachable via More menu or direct navigation.

### Modal Presentations

- `task/new` — modal
- `quick-capture` — modal

### Calendar Item Routing (`src/lib/calendarNavigation.ts`)

| Item type | Route |
|-----------|-------|
| Task | `/task/:id` |
| Habit | `/habit/:id` |
| Routine | `/routine/:id` |
| Milestone | `/project/:projectId` or `/goal/:goalId` if linked |
| Event | `/calendar/item/event/:id` |
| Fallback | `/calendar/item/:type/:sourceId` |

---

## 7. Design System & Theming

### Architecture

Two-layer token system in `src/styles/`:

```
tokens/colors.ts       → raw palette (only place for hex in tokens)
tokens/spacing.ts      → spacing scale
tokens/radii.ts        → border radii
tokens/typography.ts   → font sizes, weights, variants
tokens/shadows.ts      → shadow presets
themes/light.ts        → light semantic colors
themes/dark.ts         → dark semantic colors
createTheme.ts         → AppTheme type, useTheme(), useThemedStyles()
```

**Default theme:** Dark (`themeStore` default: `colorScheme: 'dark'`)

### Dark Theme Key Colors (`src/styles/themes/dark.ts`)

| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#0F1117` | Screen background |
| `backgroundSecondary` | `#161B26` | Cards, inputs |
| `surface` | `#1A1F2E` | Elevated surfaces |
| `textPrimary` | `#F1F5F9` | Headings, titles |
| `textSecondary` | `#94A3B8` | Subtitles |
| `textMuted` | `#64748B` | Captions, hour labels |
| `primary` | purple500 (`#A855F7` area) | CTAs, selected states |
| `primaryMuted` | `#1E1B4B` | Selected pill backgrounds |
| `border` | `#2A3142` | Dividers, block borders |
| `navActive` | purple400 | Active tab icon |
| `navInactive` | `#64748B` | Inactive tab icon |

### Component Conventions

- Use `useTheme()` for all colors — never hardcode hex in components (exception: calendar block accent colors in `calendarLayout.ts`)
- Typography via `theme.typography.h1`, `.body`, `.caption`, etc.
- Spacing via `theme.spacing.xs` through `.xl`
- Icons: Ionicons for UI chrome; Lucide for task category icons via `TaskIcon`

### Primitive Components (`src/components/`)

`Button`, `Card`, `Badge`, `TextInput`, `TextArea`, `IconButton`, `ListItem`, `EmptyState`, `LoadingSkeleton`, `ProgressBar`, `CircularProgress`, `SectionHeader`, `ScreenHeader`, `FilterChips`, `FloatingActionButton`, `BottomNav`

---

## 8. State Management

### Zustand Stores (`src/stores/`)

| Store | Persisted | Key State |
|-------|-----------|-----------|
| `calendarStore` | Yes (AsyncStorage `momentum-calendar`) | `view`, `selectedDateKey`, `filters` |
| `themeStore` | No | `colorScheme: 'light' \| 'dark'` |
| `dayScheduleStore` | Yes | `wakeTime` (default `06:30`), `sleepTime` (default `22:30`) |
| `focusTimerStore` | Yes | DND settings, break duration |
| `rescheduleModalStore` | No | `target: RescheduleTarget \| null` |
| `rescheduleUndoStore` | No | Undo snackbar after reschedule |

### Calendar Store Shape

```typescript
interface CalendarState {
  view: 'day' | 'week' | 'month';     // default: 'day'
  selectedDateKey: string;            // YYYY-MM-DD, default: today
  filters: CalendarFilters;
  setView(view): void;
  setSelectedDate(date: Date): void;
  goToToday(): void;
  toggleFilter(key): void;
  setFilters(filters): void;
}
```

### TanStack Query

- All server data fetched via hooks in `src/hooks/queries/`
- Cache keys centralized in `src/lib/queryKeys.ts`
- Pattern: query hook wraps service function; mutation invalidates list + detail keys
- No optimistic updates by default

---

## 9. Data Layer Architecture

### Request Flow

```
Screen (app/)
  → hooks/queries/useXxx()
    → services/xxx.service.ts
      → lib/supabase.ts (typed PostgREST client)
        → Supabase Postgres (RLS enforced)
```

### Service Pattern (`src/services/*.service.ts`)

Every production entity service follows:

```typescript
// 1. Get authenticated user
const userId = await getCurrentUserId(); // throws AUTH_REQUIRED if no session

// 2. Query with user_id filter
const data = throwOnErrorList(
  await supabase.from('tasks').select('*').eq('user_id', userId)
);

// 3. Soft-delete filter (default)
applySoftDeleteFilter(query); // .is('deleted_at', null)

// 4. Writes validated with Zod
createTaskSchema.parse(input);
```

Errors throw `ServiceError` with PostgREST code (`src/lib/serviceUtils.ts`).

### Soft Delete

- `deleted_at` timestamp on all production entities
- `softDelete` sets `deleted_at = now()`
- `restore` clears `deleted_at`
- Lists exclude deleted by default

### Date Handling (`src/lib/dateUtils.ts`)

- All calendar dates use **local timezone** `dateKey` format: `YYYY-MM-DD`
- `startOfLocalDay`, `endOfLocalDay`, `toDateKey`, `parseDateKey`
- Week starts per `startOfWeek()` implementation in dateUtils

---

## 10. Database Schema (Supabase)

Migrations in `supabase/migrations/` — apply in order.

### Migration Index

| File | Contents |
|------|----------|
| `20250709000000_profiles.sql` | `profiles` table, `handle_new_user()` trigger on auth signup |
| `20250709000001_production_enums_functions.sql` | All production enums + ownership validators + `set_updated_at()` |
| `20250709000002_production_tables.sql` | Production tables (see below) |
| `20250709000003_production_rls.sql` | RLS: CRUD own rows on all production tables |
| `20250709000004_draft_enums_functions.sql` | `plan_draft_status` enum + draft validators |
| `20250709000005_draft_tables.sql` | Draft plan tables (AI output before approval) |
| `20250709000006_draft_rls.sql` | RLS on draft tables |
| `20250709000007_approve_plan.sql` | `approve_plan_transaction()` RPC + `draft_to_production_map` |
| `20250709000008_habit_routine_completions.sql` | `habit_completions`, `routine_step_completions`, `frequency_config` |
| `20250709000009_didnt_get_done.sql` | Missed task columns + `later`/`backlog` task statuses |
| `20250709000010_task_icon_fields.sql` | `tasks.category`, `icon_key`, `icon_color` |

### Production Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `goals` | Direction-setting outcomes | `title`, `status`, `sort_order`, `completed_at` |
| `projects` | Goal subdivisions | FK `goal_id` |
| `milestones` | Weighted progress checkpoints | `weight`, `due_date`, `status`, FK `project_id` |
| `tasks` | Executable work units | `scheduled_for`, `scheduled_time`, `due_at`, `estimated_minutes`, `status`, `priority`, icon fields, missed fields |
| `habits` | Recurring behaviors (no goal progress) | `frequency`, `frequency_config`, streak fields |
| `routines` / `routine_steps` | Multi-step daily sequences | steps FK routine |
| `calendar_events` | Time blocks | `start_at`, `end_at`, `event_type`, optional task/habit/routine FK |
| `notes` | Polymorphic notes | FK to any entity |
| `file_assets` | File metadata | storage path + entity FK |
| `activity_log` | Audit trail | `activity_type`, `resource_type`, `metadata` jsonb |

### Task Status Enum

`inbox`, `scheduled`, `in_progress`, `completed`, `moved`, `removed`, `later`, `backlog`

### Draft Tables (AI Flow)

Mirror production shape with `temp_id` graph (no production FKs):

- `plan_drafts` (root: `dream_text`, `dream_category`, `status`, `current_step`, `raw_ai_payload`)
- `draft_goals`, `draft_projects`, `draft_milestones`, `draft_tasks`, `draft_habits`, `draft_routines`, `draft_routine_steps`, `draft_calendar_events`

### Approve Plan RPC

`approve_plan_transaction(p_draft_id uuid) returns jsonb`

- SECURITY DEFINER, granted to `authenticated`
- Validates: auth, draft exists, not already approved, `current_step = 'review_ready'`, has ≥1 draft goal
- Promotes in dependency order: goals → projects → milestones → routines → steps → tasks → habits → events
- Writes `draft_to_production_map` for lineage
- Sets draft `status = 'approved'`
- Returns `{ success, goal_id, project_count, milestone_count, task_count }`

### RLS Pattern (All Tables)

```sql
-- SELECT/INSERT/UPDATE/DELETE where auth.uid() = user_id
```

### Missed Task Columns (tasks table)

| Column | Purpose |
|--------|---------|
| `scheduled_time` | Time portion for scheduled tasks |
| `missed_at` | When task was marked missed |
| `missed_status` | `unresolved` / `resolved` |
| `missed_resolved_at` | Resolution timestamp |
| `missed_resolution` | `completed`, `rescheduled`, `moved_to_later`, `moved_to_backlog`, `deleted`, `dismissed` |

---

## 11. Edge Functions & AI Flow

Located in `supabase/functions/`.

| Function | Purpose |
|----------|---------|
| `generate-discovery-questions` | Returns AI discovery Q&A for dream intake |
| `generate-plan` | Calls AI model, writes draft entities to `draft_*` tables |
| `approve-plan` | HTTP wrapper that invokes `approve_plan_transaction` RPC |

**Critical rule:** AI never writes to production tables directly. All AI output → draft tables → user review → RPC approval.

---

## 12. Authentication

### Client (`src/lib/supabase.ts`)

- Typed `Database` generic
- AsyncStorage session persistence
- Auto token refresh; pauses on app background

### AuthProvider Context

```typescript
{
  session, user, profile, isLoading, isConfigured
  signUp({ email, password, displayName? })
  signIn({ email, password })
  signOut()
  refreshProfile()
}
```

### Screens

| Screen | Path | Behavior |
|--------|------|----------|
| Welcome | `/(auth)/welcome` | CTA to sign-up or sign-in |
| Sign Up | `/(auth)/sign-up` | Email/password ≥6 chars, optional display name |
| Sign In | `/(auth)/sign-in` | Email/password |

Apple/Google buttons present but **disabled** ("coming soon").

### Profile Creation

DB trigger `handle_new_user()` auto-inserts `profiles` row from signup metadata `display_name`.

---

## 13. Feature Specifications

### Projects Tab (`app/(tabs)/projects.tsx`)

- Lists projects from `useProjects()` with goal name mapping
- Card tap → `/project/:id`
- Live Supabase data

### Tasks Tab (`app/(tabs)/tasks.tsx`)

- Groups open tasks via `buildTaskGroups()` in `src/lib/taskGrouping.ts`
- Groups: `today`, `comingSoon`, `nextWeek`, `comingLater`, `moreTasks`
- Sort: due date (default), priority, title, created
- Search/filter/more sheets
- Group header tap → `/tasks/group/:group`
- `TaskRow` with complete toggle, edit, delete

### Goals Tab (`app/(tabs)/goals.tsx`)

**⚠️ Uses mock data** (`src/mocks/goals.ts`) — not wired to Supabase yet.

### Progress Tab (`app/(tabs)/progress.tsx`)

- Live goals, milestones, habits
- Habit list + link to create habit

### More Tab (`app/(tabs)/more.tsx`)

- Account info, theme toggle, sign out
- Links to Dream Builder, design system

### Focus Timer (`app/focus/timer.tsx`)

- Preset durations from `src/lib/focusTimer.ts`
- `focusTimerStore` for DND/break settings
- Haptics + local notification on complete (`src/lib/focusAlarm.ts`)

---

## 14. Calendar Feature (Detailed)

This section documents the full calendar implementation including all UI decisions made during development.

### Screen Layout (`app/(tabs)/calendar.tsx`)

```
SafeAreaView (top edge only, dark background)
├── Header block (fixed, not scrollable)
│   ├── CalendarHeader (title, subtitle, search/filter/more icons, date chevrons)
│   ├── DayWeekStrip (day view ONLY — 7-day horizontal strip with colored dots)
│   └── CalendarViewSwitcher (Day/Week/Month segmented control + Sync button)
├── Content area (flex: 1)
│   ├── DayTimeGrid (day view)
│   ├── WeekPlannerView (week view)
│   └── CalendarMonthView (month view)
├── CalendarSearchSheet (modal)
├── CalendarFilterModal (modal)
├── CalendarMoreSheet (modal)
└── FAB (absolute, bottom-right) → /task/new
```

### Calendar Header (`CalendarHeader.tsx`)

| Element | Spec |
|---------|------|
| Title | "Calendar" (`theme.typography.h1`) |
| Subtitle | "Your day, time blocked for what matters." |
| Right icons | Search, filter (funnel), more (ellipsis) — 42×42 circular buttons |
| Filter dot | Shown when filters differ from defaults |
| More dot | Shown when view ≠ day |
| Date nav | `< chevron | calendar icon + "Thu, July 9" | chevron >` centered |
| Chevron step | ±1 day (day view), ±7 days (week), ±1 month (month) |

### Day Week Strip (`DayWeekStrip` in `CalendarHeader.tsx`)

- **Only visible in day view** (not week/month)
- 7 columns: SUN–SAT abbreviations + date number
- Colored dots under dates with scheduled items (`getMarkerColorsForDay`)
- Tap day → `setSelectedDate(day)` (stays in current view mode)
- Selected day: primary color fill on date circle
- Today (not selected): primary text color

### View Switcher (`CalendarViewSwitcher`)

- Segmented control: Day | Week | Month
- No borders; matches page background
- Smaller than default segmented control
- Sync button on same row (refetches `useCalendarItems`)
- Spinner while `isRefetching`

### Data Model (`CalendarItem`)

```typescript
interface CalendarItem {
  id: string;
  title: string;
  type: 'task' | 'habit' | 'routine' | 'event' | 'milestone';
  dateKey: string;           // YYYY-MM-DD
  startAt: string | null;    // ISO datetime
  endAt: string | null;      // ISO datetime (computed from estimated_minutes for tasks)
  allDay: boolean;
  status?: string;
  subtitle?: string;         // NOT shown on calendar blocks (removed "Task · Scheduled")
  sourceType: 'task' | 'calendar_event' | 'habit' | 'milestone';
  sourceId: string;
  linkedGoalId/Title?, linkedProjectId/Title?;
  durationMinutes?, category?, iconKey?, iconColor?;
}
```

### Data Aggregation (`calendar.service.ts`)

`getCalendarItemsForRange(start, end)` parallel-fetches tasks, events, habits, routines, milestones, projects, goals.

**Sources merged into CalendarItem[]:**

1. Calendar events (typed by linked entity)
2. Scheduled tasks (deduped if calendar event exists same day)
3. Habits expanded per day via `isHabitScheduledOnDay()`
4. Milestones on `due_date`

**Task end time:** `endAt` computed via `computeEndAt(startAt, estimated_minutes)` — blocks sized to actual duration.

**Dedup key:** `${sourceType}:${sourceId}:${dateKey}`

### Filters

```typescript
DEFAULT_CALENDAR_FILTERS = {
  tasks: true,
  habits: false,      // UI toggle exists but habits ALWAYS excluded in applyCalendarFilters
  routines: true,
  events: true,
  goalsProjects: true,
};
```

`applyCalendarFilters()` hard-excludes `type === 'habit'` regardless of filter toggle.

**Subtitle rule:** `buildCalendarSubtitle()` does NOT add "Task · Scheduled" for tasks. Only shows linked project/goal if present. Non-task types still get type label.

### Layout Engine (`src/lib/calendarLayout.ts`)

| Constant | Value | Usage |
|----------|-------|-------|
| `CALENDAR_HOUR_HEIGHT` | 48px | Day view hour row height |
| `WEEK_FOCUS_START_HOUR` | 6 | Week view initial scroll position (6 AM) |
| `WEEK_FOCUS_END_HOUR` | 18 | Focus window end (6 PM) — used for documentation |
| `WEEK_VIEWPORT_HOUR_COUNT` | 7 | Hours visible per screen height in week view |
| `WEEK_TIMELINE_START_HOUR` | 0 | Week grid starts at midnight |
| `WEEK_TIMELINE_END_HOUR` | 24 | Week grid ends at midnight |
| `DEFAULT_BLOCK_DURATION_MINUTES` | 30 | Fallback block duration |

**Key functions:**

- `getTimelineAnchorMinutes(startMinutes)` — floors to nearest hour (fixes 6:30 wake offset misalignment)
- `minutesToTop(minutes, anchor, hourHeight)` — Y position for absolute block placement
- `durationToHeight(minutes, hourHeight)` — block height from duration
- `layoutTimedBlocks(items, anchor, visibleStart, visibleEnd, hourHeight)` — positions all blocks
- `isShortCalendarBlock(item, height)` — ≤30 min duration or height
- `isMicroCalendarBlock(item, height)` — ≤15 min duration or height
- `getCalendarBlockAccent(item)` — type/category-based accent + background colors

**Block accent colors (hardcoded):**

| Type/Category | Accent | Background |
|---------------|--------|------------|
| Routine | `#A78BFA` | `#1E1B4B` |
| Habit | `#4ADE80` | `#14291F` |
| Eating/cooking | `#FBBF24` | `#2A2214` |
| Workout/health | `#4ADE80` | `#14291F` |
| Meeting/focus | `#60A5FA` | `#142033` |
| Sleep | `#6366F1` | `#1E1B4B` |
| Event | `#60A5FA` | `#142033` |
| Milestone | `#F472B6` | `#2A1418` |
| Task (default) | `#2DD4BF` | `#14291F` |
| Custom | `item.iconColor` | `#1A1F2E` |

### Day View (`DayTimeGrid.tsx`)

**Timeline bounds:** Uses `dayScheduleStore` wake/sleep times (default 06:30–22:30), NOT fixed 6 AM–11 PM.

**Layout:**
- All-day / unscheduled items section at top (if any)
- Scrollable vertical timeline below
- Left gutter: 52px time labels
- Hour rows: 48px each (`CALENDAR_HOUR_HEIGHT`)
- Grid lines via `HourGridLines`
- Current time indicator on today (`CurrentTimeIndicator`)
- Task blocks: absolute positioned, full column width, square corners (`borderRadius: 0`)

**Empty state:** Dashed border "Tap to add something to your day" at first hour row.

### Day View Task Blocks (`CalendarTimeBlock.tsx` — day mode)

| Block size | Icon | Title | Time interval |
|------------|------|-------|---------------|
| Normal (>30 min) | TaskIcon or type icon (28px box) | Left, semibold | Right, muted, with `paddingRight: theme.spacing.sm` |
| Short (≤30 min) | Hidden | Left, 9px font | Right, 8px font |
| Micro (≤15 min) | Hidden | Left, 8px font | Right, 8px font |

- No subtitle shown on timeline blocks
- `borderLeftWidth: 3` accent stripe
- `borderRadius: 0` (square corners)
- Full width, no right padding on block container (time text has its own right padding)
- Long press → reschedule modal

### Week View (`WeekPlannerView.tsx`)

**Layout:**
- 7 equal-width day columns (`flex: 1`) — entire week fits horizontally, no horizontal scroll
- Fixed day headers (SUN–SAT + date circles, 22px)
- Optional all-day row (if items exist)
- Vertically scrollable time grid

**Hour sizing:**
```typescript
hourHeight = gridHeight / WEEK_VIEWPORT_HOUR_COUNT  // 7 hours fill viewport
timelineHeight = hourHeight * 24                     // full day scrollable
```

**Initial scroll:** Auto-scrolls to 6 AM on mount (`WEEK_FOCUS_START_HOUR * hourHeight`). Resets when `selectedDateKey` changes.

**Scroll behavior:**
- Scroll up → see midnight to 6 AM
- Default viewport → ~7 hours starting at 6 AM (taller blocks than fitting full 12 hours)
- Scroll down → see evening through midnight

**Week task blocks (`weekCell` mode):**
- Title only — no icons, no timestamps, no subtitle
- `titleFontSize: 11`
- Multi-line title: `Math.floor((blockHeight - 6) / 14)` lines
- Square corners, full column width
- Tap day header → `setSelectedDate(day)` only (does NOT switch to day view)

**Time labels:** 40px gutter, 9px font
**Grid gap:** 4px between time labels and day columns

### Month View (`CalendarMonthView.tsx`)

- 42-cell month grid (6 weeks)
- Colored dots on days with items
- Tap day → selects date + shows `SelectedDayAgenda` below
- Agenda: sorted list of that day's items

### Calendar Interactions

| Action | Behavior |
|--------|----------|
| Tap block | Navigate to entity detail via `getCalendarItemRoute()` |
| Long press block | Open global reschedule modal |
| Tap FAB | `/task/new` modal |
| Search | Client-side filter by title/subtitle |
| Filter modal | Toggle content type filters |
| More sheet | Jump to today, switch view mode |
| Sync | Refetch calendar query |

### React Query Hook (`useCalendarItems`)

Cache key includes: view mode, selectedDateKey, date range ISO strings, filters.

Date ranges:
- **Day:** selected date only
- **Week:** `startOfWeek(selected)` → `endOfWeek(selected)`
- **Month:** full grid range (start of first week → end of last week)

---

## 15. Task System

### Create Task (`app/task/new.tsx` — modal)

**Form state (`CreateTaskFormState`):**

```typescript
{
  taskType: 'standalone' | 'project'
  title: string
  projectId: string | null
  scheduledFor: string | null      // dateKey
  scheduledTime: string | null     // HH:mm
  estimatedMinutes: number | null
  location: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  tags: string[]
  notes: string
  reminderEnabled: boolean
  reminderOption: string
  aiPlanningEnabled: boolean       // default true
}
```

**Sheets:** date, time, duration, location, priority, tags, notes, project, reminder.

Category inferred via `inferTaskCategory()` unless manually set. Icon via `TaskIcon` picker on detail screen.

**Metadata storage:** Location, tags, reminders stored in `description` text field (not separate DB columns) on create.

### Task Detail (`app/task/[id].tsx`)

Extended form adds: `category`, `repeat`, `subtasks[]`, status, attachments, activity log.

### Task Icons (`src/lib/taskIconMap.ts` + `TaskIcon` component)

- Maps `category`, `icon_key`, `icon_color` to Lucide icons
- Inference from title keywords when no explicit key
- Colors per category in theme tokens

### Task Grouping (`src/lib/taskGrouping.ts`)

Open tasks (not completed/removed) grouped by date proximity to today.

---

## 16. Today Screen

**File:** `app/(tabs)/today.tsx`  
**Data:** `useTodayScreen()` → `getTodayScreenData()` in `today.service.ts`

### TodayScreenData Shape

```typescript
{
  goals: TodayGoalStripItem[]
  habits: TodayHabitStripItem[]
  focus: TodayFocusItem | null
  nextMilestone: TodayNextMilestoneItem | null
  routines: TodayRoutineCardItem[]
  didntGetDone: DidntGetDoneItem[]
  missedTaskCount: number
  timeline: TodayTimelineItem[]
  hasProductionData: boolean
}
```

### UI Sections (when `hasProductionData`)

1. `TodayHeader` — greeting from profile, notification dot if missed tasks
2. `DreamsStrip` — active goals with progress bars
3. `TodayHabitsCard` — today's scheduled habits
4. `DidntGetDoneCard` — unresolved missed tasks
5. `ScheduleTimeline` — merged wake/routines/timeline/sleep (`buildTodaySchedule()`)
6. `FocusSessionCard` → `/focus/timer`

### Empty State

Same layout shell with empty data + "Build a plan" CTA → `/dream`

### Schedule Builder (`src/lib/todayScheduleBuilder.ts`)

Merges: wake time, morning/night routines (slot inference), calendar timeline items, sleep time. Sorted by `sortMinutes`. Marks `isActive` based on current time proximity.

---

## 17. Reschedule System

**Global modal** mounted in `app/_layout.tsx` as `<RescheduleHost />`.

**Store:** `useRescheduleModalStore` — `{ target: RescheduleTarget | null, open, close }`

**Trigger:** Long-press on calendar blocks, today timeline items, missed task cards.

**Actions** (`src/services/reschedule.service.ts`):
- Move to today / tomorrow / next week
- Pick date & time
- Change duration
- Undo via `rescheduleUndoStore` snackbar

**Target shape** includes full item identity + schedule snapshot + `isMissed?` flag.

---

## 18. Dream Builder / AI Onboarding

### Route Flow

```
/dream              → Capture dream text
/dream/discovery    → AI discovery Q&A
/dream/building     → Plan generation loading (polls)
/dream/review       → Review AI draft plan
/dream/approve      → Approve plan
/dream/first-step   → Post-approval first action
/dream/congratulations → Celebration
```

### Key Files

| File | Role |
|------|------|
| `src/features/dream/useDiscoveryWizard.ts` | Discovery step state machine |
| `src/features/dream/useBuildingPlan.ts` | Polls plan generation status |
| `src/services/discovery.service.ts` | Edge Function for questions |
| `src/services/planGeneration.service.ts` | Edge Function for plan |
| `src/services/planApproval.service.ts` | Edge Function for approval |
| `src/services/drafts.service.ts` | Draft entity CRUD |

---

## 19. Component Inventory

### Calendar Components (`src/components/Calendar/`)

| File | Purpose |
|------|---------|
| `CalendarHeader.tsx` | Header + `DayWeekStrip` + `CalendarViewSwitcher` |
| `DayTimeGrid.tsx` | Day view timeline |
| `WeekPlannerView.tsx` | Week view 7-column grid |
| `CalendarMonthView.tsx` | Month grid + agenda |
| `CalendarTimeBlock.tsx` | Task/event block (day + week modes) |
| `CurrentTimeIndicator.tsx` | Now line + `HourGridLines` |
| `CalendarFilterModal.tsx` | Filter toggles |
| `CalendarFilterChips.tsx` | Chip presets (not wired in screen) |
| `CalendarSearchSheet.tsx` | Search overlay |
| `CalendarMoreSheet.tsx` | More actions sheet |
| `CalendarEmptyState.tsx` | Zero-state |
| `SelectedDayAgenda.tsx` | Month view day agenda |
| `CalendarDayView.tsx` | *(legacy/unused)* |
| `CalendarWeekView.tsx` | *(legacy/unused)* |
| `CalendarItemCard.tsx` | *(legacy/unused)* |

### Today Components (`src/components/Today/`)

`TodayHeader`, `DreamsStrip`, `TodayHabitsCard`, `ScheduleTimeline`, `FocusSessionCard`, `CreateMenu`, `AvatarMenu`, etc.

### Task Components

`CreateTask/*` (form + sheets), `TaskDetail/*` (detail sections + sheets), `Tasks/*` (list rows + sheets), `TaskIcon/`

### Reschedule Components

`Reschedule/RescheduleHost`, `RescheduleModal`, `RescheduleUndoSnackbar`

---

## 20. Known Gaps & Mock Data

| Area | Status |
|------|--------|
| Goals tab (`app/(tabs)/goals.tsx`) | Mock data only |
| Apple/Google auth | UI disabled |
| Calendar habits | Fetched but always filtered out of display |
| `CalendarFilterChips` | Built but not wired in calendar screen (modal used instead) |
| Legacy calendar files | `CalendarDayView`, `CalendarWeekView`, `CalendarItemCard` unused |
| README note on goals/tasks UI | Outdated — tasks and calendar are built with live data |

---

## 21. Rebuild Checklist for AI Agents

To recreate this app from scratch, execute in this order:

### Phase 1: Scaffold
- [ ] Init Expo SDK 54 project with expo-router, TypeScript strict
- [ ] Configure path alias `@/*` → `src/*`
- [ ] Set up folder structure per Section 3
- [ ] Install all dependencies per Section 2

### Phase 2: Design System
- [ ] Implement token files in `src/styles/tokens/`
- [ ] Implement `themes/light.ts` and `themes/dark.ts`
- [ ] Implement `createTheme.ts` with `ThemeProvider` and `useTheme()`
- [ ] Build primitive components (Button, Card, TextInput, etc.)
- [ ] Default to dark theme

### Phase 3: Supabase Backend
- [ ] Apply all 11 migrations in order (Section 10)
- [ ] Deploy 3 Edge Functions (Section 11)
- [ ] Generate `src/types/supabase.ts`
- [ ] Create `src/types/entities.ts` aliases
- [ ] Create Zod schemas in `src/schemas/`

### Phase 4: Data Layer
- [ ] Implement `src/lib/supabase.ts` with AsyncStorage auth
- [ ] Implement `src/lib/serviceUtils.ts` error handling
- [ ] Implement all services in `src/services/`
- [ ] Implement `src/lib/queryKeys.ts`
- [ ] Implement all hooks in `src/hooks/queries/`
- [ ] Wire `QueryProvider` in root layout

### Phase 5: Auth
- [ ] Implement `AuthProvider`, `AuthGate`, auth screens
- [ ] Profile trigger on signup
- [ ] Prototype mode when env not configured

### Phase 6: Navigation Shell
- [ ] Root stack per Section 6
- [ ] Custom `AppTabBarWithFab` with center FAB
- [ ] Today tab icon-only (no label), missed task badge
- [ ] Hidden tabs for goals/focus/more/progress

### Phase 7: Core Features
- [ ] Today screen with `today.service.ts` aggregation
- [ ] Tasks tab with grouping and sheets
- [ ] Task create (modal) and detail screens
- [ ] Projects, routines, habits detail screens
- [ ] Reschedule global modal system
- [ ] Missed tasks ("Didn't get done") flow
- [ ] Focus timer

### Phase 8: Calendar (match Section 14 exactly)
- [ ] `calendarStore` with persisted view/date/filters
- [ ] `calendar.service.ts` aggregation with dedup
- [ ] `calendarLayout.ts` positioning engine
- [ ] `CalendarHeader` with day strip (day view only)
- [ ] `DayTimeGrid` with wake/sleep bounds, 48px hours
- [ ] `CalendarTimeBlock` day mode (icon + title + time, short block variants)
- [ ] `WeekPlannerView` (7 columns, 24h scroll, 6 AM default, 7h viewport, title-only blocks)
- [ ] `CalendarMonthView` with agenda
- [ ] Search, filter, more sheets
- [ ] FAB for new task
- [ ] Week day tap selects date without changing view

### Phase 9: Dream Builder
- [ ] 7-screen wizard flow
- [ ] Discovery + plan generation Edge Function integration
- [ ] Draft review UI
- [ ] Approve plan RPC call

### Phase 10: Polish
- [ ] Theme toggle in More screen
- [ ] Design system preview screen
- [ ] Run `npm run typecheck` and `npm run lint`

---

## Related Documentation

| Document | Path |
|----------|------|
| Product Principles | `docs/product-principles.md` |
| Technical Decisions | `docs/technical-decisions.md` |
| Database Schema | `docs/database-schema.md` |
| Supabase Setup | `docs/supabase-setup.md` |
| Environment Variables | `docs/environment-variables.md` |

---

*This document should be updated whenever major features ship or architectural decisions change.*
