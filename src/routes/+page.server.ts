import type { PageServerLoad } from './$types';
import { loadShoes, loadMeta } from '$lib/loaders';

export const load: PageServerLoad = async ({ locals }) => {
  const sb = locals.supabase;
  const [shoes, meta] = await Promise.all([loadShoes(sb), loadMeta(sb)]);
  return { shoes, meta };
};
