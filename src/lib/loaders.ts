// Server-side shoe loader: Supabase if configured, bundled JSON otherwise.
import type { Shoe, Meta } from './types';
import { withDerived } from './preferences';
import { rowToShoe } from './rowToShoe';
import type { SupabaseClient } from '@supabase/supabase-js';
import shoesJson from '../../static/data/shoes.json';
import metaJson from '../../static/data/meta.json';

const FALLBACK_SHOES = withDerived(shoesJson as Shoe[]);
const FALLBACK_META = metaJson as unknown as Meta;

export async function loadShoes(
  sb: SupabaseClient | null,
  opts: { includeDeleted?: boolean } = {},
): Promise<Shoe[]> {
  if (!sb) return FALLBACK_SHOES;
  const q = sb.from('shoes_full').select('*');
  const { data, error } = opts.includeDeleted ? await q : await q.is('deleted_at', null);
  if (error) throw error;
  return withDerived((data ?? []).map(rowToShoe));
}

export async function loadMeta(sb: SupabaseClient | null): Promise<Meta> {
  if (!sb) return FALLBACK_META;
  const { data, error } = await sb
    .from('shoes_full')
    .select('brand, foam, type, categories')
    .is('deleted_at', null);
  if (error) throw error;
  const brands = new Set<string>();
  const foams = new Set<string>();
  const types = new Set<string>();
  const categories = new Set<string>();
  let count = 0;
  for (const r of data ?? []) {
    count += 1;
    if (r.brand) brands.add(r.brand as string);
    if (r.foam) foams.add(r.foam as string);
    if (r.type) types.add(r.type as string);
    for (const c of (r.categories as string[]) ?? []) categories.add(c);
  }
  return {
    generatedAt: new Date().toISOString().slice(0, 10),
    shoeCount: count,
    brands: [...brands].sort(),
    foams: [...foams].sort(),
    types: [...types].sort(),
    categories: [...categories].sort(),
    ranges: {},
  };
}
