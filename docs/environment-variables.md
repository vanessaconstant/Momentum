# Environment Variables

Momentum uses Expo's built-in `.env` support. Only variables prefixed with `EXPO_PUBLIC_` are embedded in the client bundle at build time.

## Setup

1. Copy the example file:

   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase project URL and anon key (see [Supabase Setup](supabase-setup.md)).

3. Restart the dev server after changing `.env`:

   ```bash
   npx expo start --clear
   ```

## Required variables (Phase 4+)

| Variable | Description | Required |
| --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes — for auth |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous (public) key | Yes — for auth |

Without these variables, the app skips auth and opens the prototype directly (useful for UI-only development).

## Security rules

- **Never commit `.env`** — it is listed in `.gitignore`.
- **Never put secrets in `EXPO_PUBLIC_*` variables** — they ship in the client bundle and are visible to anyone who inspects the app.
- Server-side secrets (AI API keys, service role keys) belong in **Supabase Edge Functions** only, not in the mobile app.
- Commit `.env.example` with placeholder values so other developers know which variables to set.

## Accessing variables in code

Use the typed helpers:

```typescript
import { env } from '@/lib/env';
import { isSupabaseConfigured } from '@/lib/supabase';

// env.supabaseUrl — Supabase project URL
// isSupabaseConfigured() — true when both vars are set
```

## Expo Go on a physical phone

Environment variables are baked in when Metro bundles the app. After editing `.env`, restart with `--clear` and reload the app in Expo Go (shake device → Reload).
