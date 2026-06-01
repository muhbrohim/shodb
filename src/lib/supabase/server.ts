// Per-request server Supabase client wired into SvelteKit cookies.
import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';

const URL = env.PUBLIC_SUPABASE_URL;
const KEY = env.PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabase = !!(URL && KEY);

export function createSupabaseServerClient(cookies: Cookies) {
  if (!hasSupabase) return null;
  const cookieMethods: CookieMethodsServer = {
    getAll: () => cookies.getAll(),
    setAll: (toSet) => {
      for (const { name, value, options } of toSet) {
        cookies.set(name, value, { ...options, path: '/' });
      }
    },
  };
  return createServerClient(URL!, KEY!, { cookies: cookieMethods });
}
