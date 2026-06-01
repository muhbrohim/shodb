import type { PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { loadShoes, loadMeta } from '$lib/loaders';

export const load: PageServerLoad = async ({ params, locals, url }) => {
  const session = await locals.getSession();
  if (!session) throw redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  const [shoes, meta] = await Promise.all([
    loadShoes(locals.supabase),
    loadMeta(locals.supabase),
  ]);
  const shoe = shoes.find((s) => s.id === params.id);
  if (!shoe) throw error(404, 'Shoe not found');
  return { shoe, meta };
};
