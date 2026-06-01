import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals, url }) => {
  const session = await locals.getSession();
  if (!session) throw redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
  const sb = locals.supabase;
  if (!sb) return { rows: [], hasSupabase: false };
  const { data, error } = await sb
    .from('shoes')
    .select('id, brand, version, deleted_at')
    .not('deleted_at', 'is', null)
    .order('deleted_at', { ascending: false });
  if (error) throw error;
  return { rows: data ?? [], hasSupabase: true };
};
