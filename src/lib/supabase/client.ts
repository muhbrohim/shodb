// Browser Supabase client (singleton).
// Returns null when env vars are missing — the app still works off bundled JSON.
import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { env } from '$env/dynamic/public';

const URL = env.PUBLIC_SUPABASE_URL;
const KEY = env.PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = !!(URL && KEY);

export const supabase: SupabaseClient | null = hasSupabase
  ? createBrowserClient(URL!, KEY!)
  : null;
