/**
 * Client-safe environment variables (EXPO_PUBLIC_* only).
 *
 * Copy .env.example to .env and fill in values locally.
 * Never commit .env or real secrets. See docs/environment-variables.md.
 */
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
} as const;
