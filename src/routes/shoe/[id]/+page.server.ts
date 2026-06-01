import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { loadShoes } from '$lib/loaders';

export const load: PageServerLoad = async ({ params, locals }) => {
  const shoes = await loadShoes(locals.supabase);
  const shoe = shoes.find((s) => s.id === params.id);
  if (!shoe) throw error(404, 'Shoe not found');
  return { shoe, all: shoes };
};
