import type { PageServerLoad } from './$types';
import { loadMeta } from '$lib/loaders';

export const load: PageServerLoad = async ({ locals }) => {
  const meta = await loadMeta(locals.supabase);
  return { meta };
};
