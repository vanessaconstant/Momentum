# Technical Decisions

Architecture and stack choices for Momentum. Phase 0 establishes guardrails; implementation follows in later phases.

---

## Platform lock: Expo SDK 54

**Decision:** Pin the mobile app to **Expo SDK 54**. Do not upgrade to SDK 55 or higher without an explicit project decision.

**Rationale:**

- Expo Go on developer devices requires SDK version parity.
- SDK 54 ships with React Native 0.81 and React 19.1.
- Upgrades are intentional events, not drive-by dependency bumps.

**Enforcement:**

- `package.json` uses `expo@~54.0.0` and compatible peer versions.
- Run `npx expo install --check` before merging dependency changes.
- Document any exception in this file with date and reason.

---

## Stack overview

| Layer | Choice | Role |
| --- | --- | --- |
| Mobile framework | React Native | Cross-platform iOS and Android |
| Tooling & runtime | Expo SDK 54 | Build, dev server, OTA updates, native modules |
| Language | TypeScript | Type safety across app and shared schemas |
| Backend | Supabase | Postgres, auth, realtime, row-level security |
| Server logic | Supabase Edge Functions | AI orchestration, validation, privileged writes |
| Server state | TanStack Query | Fetching, caching, sync with Supabase |
| Client state | Zustand | UI state, drafts, local preferences |
| Forms | React Hook Form | Performant forms with minimal re-renders |
| Validation | Zod | Runtime schemas shared with API contracts |

---

## React Native + Expo

**Decision:** Use Expo managed workflow with SDK 54.

**Rationale:**

- Fast iteration with Expo Go during early development.
- Consistent native module versions via `expo install`.
- EAS Build available when custom native code is needed.

**Not in Phase 0:** Screens, navigation shell, or app entry beyond package scaffolding.

---

## TypeScript

**Decision:** Strict TypeScript for all application code.

**Rationale:**

- Zod schemas can infer types for forms and API payloads.
- Catches contract drift between mobile client and Edge Functions early.

---

## Supabase

**Decision:** Supabase as the primary backend—Postgres, Auth, Realtime, and Storage as needed.

**Rationale:**

- Row-level security keeps user data isolated at the database layer.
- Realtime supports live updates for collaborative or multi-device use.
- Edge Functions colocate server logic close to the database.

**Patterns (planned):**

- Production writes only after user approval flows complete on the client.
- AI-generated content lands in draft tables or transient storage until approved.
- RLS policies enforce per-user access on every table.

**Not in Phase 0:** Schema, migrations, auth flows, or client SDK wiring.

---

## Supabase Edge Functions

**Decision:** Run AI calls, sensitive validation, and privileged operations in Edge Functions—not in the mobile app.

**Rationale:**

- API keys and model credentials never ship in the client bundle.
- Server-side validation enforces product rules (e.g., draft-only AI output) before writes.
- Central place to audit and rate-limit AI usage.

**Not in Phase 0:** Function implementations or deployment config.

---

## TanStack Query

**Decision:** TanStack Query for all server-backed data.

**Rationale:**

- Cache invalidation after approval flows keeps UI in sync with Supabase.
- Optimistic updates can be used sparingly; production writes follow explicit approval.
- Standard pattern for React Native + REST/Supabase client.

---

## Zustand

**Decision:** Zustand for client-only and ephemeral state.

**Use cases (planned):**

- Draft review UI state before submit.
- Onboarding step position.
- Lightweight preferences not worth a server round-trip.

**Not for:** Source of truth for goals, milestones, or calendar data—that lives in Supabase via TanStack Query.

---

## React Hook Form + Zod

**Decision:** Pair React Hook Form with Zod resolvers for all user input.

**Rationale:**

- Zod schemas document and enforce shape at form submit and API boundaries.
- Same schema concepts can be reused in Edge Function validation.
- Aligns with "user reviews before write"—forms represent explicit user intent.

---

## AI integration (planned)

**Decision:** AI is draft-only; Edge Functions mediate all model calls.

**Flow (planned):**

1. Client requests a draft (goal breakdown, milestone suggestions, etc.).
2. Edge Function calls the model and returns draft payload—no production write.
3. User reviews and edits in the app.
4. Client submits approved payload; Edge Function validates and writes to Postgres.

This mirrors [Product Principles](product-principles.md): AI creates drafts only; users approve before production database writes.

**Not in Phase 0:** Model provider selection, prompts, or API routes.

---

## What we are not building in Phase 0

- App screens or navigation
- Database schema or migrations
- Authentication flows
- AI calls or Edge Function code
- Feature-specific components or hooks

Phase 0 deliverables: mission (README), product principles, technical decisions, and SDK 54–pinned `package.json`.

---

## Phase 7: Data access layer

**Decision:** Typed services + TanStack Query hooks sit between UI and Supabase. No screen wiring in this phase.

### Generated Supabase types

- Location: `src/types/supabase.ts`
- Re-exported from `src/types/database.ts` for the Supabase client generic
- Regenerate after schema changes: `npm run gen:types` (requires `supabase login` + linked project)
- Types were authored from migrations when CLI auth is unavailable; regenerate to diff against live schema

### App entity types

- Location: `src/types/entities.ts`
- Aliases `Tables<'goals'>`, `TablesInsert`, `TablesUpdate` for all production and draft entities
- UI and services import entity types from here, not raw `Database` paths

### Zod validation

- Location: `src/schemas/index.ts`
- `create*Schema` / `update*Schema` per entity; enum fields use `z.enum` matching Postgres enums
- Services call `.parse()` on write inputs before Supabase insert/update
- JSONB fields (`metadata`, `raw_ai_payload`) are cast via `toJson()` in services after Zod validates shape

### Service layer

- Location: `src/services/*.service.ts`
- Each service: `list`, `getById`, `create`, `update`, `softDelete`, `restore` (where applicable)
- Uses `src/lib/supabase.ts` client
- `getCurrentUserId()` from session; RLS enforces ownership at the database
- Default queries filter `deleted_at is null` via `applySoftDeleteFilter`
- Errors throw `ServiceError` with PostgREST code/details (`src/lib/serviceUtils.ts`)

### TanStack Query hooks

- Location: `src/hooks/queries/`
- Barrel export: `src/hooks/queries/index.ts`
- Cache keys: `src/lib/queryKeys.ts` — `[entity, 'list' | 'detail', filters]`
- `QueryProvider` wraps the app in `app/_layout.tsx`
- Mutations invalidate list + detail keys on success
- **No optimistic updates** in Phase 7 for updates (invalidate-only). Optimistic title/status can be added per-entity later when wiring UI.

### Soft delete behavior

- `softDelete*` sets `deleted_at = now()`; lists exclude deleted rows by default
- `restore*` sets `deleted_at = null`
- Pass `{ includeDeleted: true }` to list/get when needed (e.g. trash UI)

### Error handling pattern

```typescript
try {
  await createGoal(input);
} catch (error) {
  if (error instanceof ServiceError) {
    // error.message, error.code ('AUTH_REQUIRED', 'NOT_FOUND', PostgREST codes)
  }
}
```

Hooks surface errors via `useMutation` / `useQuery` `error` state (`ServiceError`).

---

## Dependency hygiene

- Prefer `npx expo install <package>` for Expo-compatible versions.
- After any dependency change, run `npx expo-doctor`.
- Never bump `expo` to SDK 55+ without updating this document and confirming Expo Go compatibility strategy.
