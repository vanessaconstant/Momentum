# Momentum

**Turn dreams into realistic roadmaps and daily action.**

Momentum is an AI-first planning coach for mobile. It helps people move from vague aspirations to clear direction, meaningful milestones, and focused execution—without guilt, shame, or busywork that doesn't count.

## Mission

Most planning tools either dump a to-do list on you or automate decisions you never agreed to. Momentum sits in the middle: **AI proposes, you decide.** The app turns what you want into drafts you can review, refine, and approve—then keeps unfinished work visible until you act on it.

We measure progress by **milestones** (real movement toward a goal), not random task checkoffs. **Goals** set direction. The **calendar** is where execution happens. **Habits** build momentum over time but never pretend to advance a goal on their own.

## Phase 4: Supabase Auth

Email + password authentication is connected. Prototype screens remain available after login.

| Document | Purpose |
| --- | --- |
| [Product Principles](docs/product-principles.md) | Non-negotiable product rules |
| [Technical Decisions](docs/technical-decisions.md) | Stack and architecture choices |
| [Environment Variables](docs/environment-variables.md) | Required env vars and security rules |
| [Supabase Setup](docs/supabase-setup.md) | Migration, RLS, and auth configuration |
| [Database Schema](docs/database-schema.md) | Production tables, progress rules, soft delete |

Goals and tasks **client UI** are not built yet — prototype screens use mock data.

## Project structure

```
app/           # Expo Router screens and layouts
src/
  components/  # Shared UI components
  features/    # Feature modules
  hooks/       # Custom React hooks
  lib/         # Utilities (env, helpers)
  services/    # API and external service clients
  styles/      # Theme and global styles
  types/       # Shared TypeScript types
docs/          # Product and technical documentation
```

## Getting Started

```bash
cp .env.example .env   # add Supabase URL + anon key for auth
npm install
npx expo start --clear
```

Scan the QR code with **Expo Go** on your phone (SDK 54). Do not upgrade Expo beyond SDK 54 without an explicit decision to move off Expo Go.

### Scripts

| Script | Description |
| --- | --- |
| `npm start` | Start Expo dev server |
| `npm run ios` | Start with iOS simulator |
| `npm run android` | Start with Android emulator |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript compiler check |

## License

TBD
