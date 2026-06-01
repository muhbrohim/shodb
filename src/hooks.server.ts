import type { Handle } from '@sveltejs/kit';
import { createSupabaseServerClient, hasSupabase } from '$lib/supabase/server';

export const handle: Handle = async ({ event, resolve }) => {
  const client = createSupabaseServerClient(event.cookies);
  // @ts-expect-error: locals may be null when supabase isn't configured
  event.locals.supabase = client;
  event.locals.getSession = async () => {
    if (!client) return null;
    const {
      data: { session },
    } = await client.auth.getSession();
    return session;
  };

  return resolve(event, {
    filterSerializedResponseHeaders: (name) => name === 'content-range',
  });
};
