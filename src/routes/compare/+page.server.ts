import type { PageServerLoad } from './$types';
import { loadShoes } from '$lib/loaders';

export const load: PageServerLoad = async ({ locals }) => {
  const shoes = await loadShoes(locals.supabase);
  return { shoes };
};
