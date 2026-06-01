import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { loadMeta } from '$lib/loaders';

export const load: PageServerLoad = async ({ locals, url }) => {
  const session = await locals.getSession();
  if (!session) throw redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  const meta = await loadMeta(locals.supabase);
  return { meta };
};
