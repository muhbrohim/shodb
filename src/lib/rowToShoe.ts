// Snake_case row from supabase -> Shoe (camelCase).
import type { Shoe } from './types';

export function rowToShoe(r: Record<string, unknown>): Shoe {
  const n = (k: string) => (r[k] == null ? undefined : (r[k] as number));
  const s = (k: string) => (r[k] == null ? undefined : (r[k] as string));
  return {
    id: r.id as string,
    brand: r.brand as string,
    version: r.version as string,
    type: s('type'),
    her: n('her'),
    fer: n('fer'),
    hsa: n('hsa'),
    fsa: n('fsa'),
    weightG: n('weight_g'),
    priceIdr: n('price_idr'),
    heel: n('heel'),
    fore: n('fore'),
    drop: n('drop'),
    width: n('width'),
    toe: n('toe'),
    mFore: n('m_fore'),
    oThick: n('o_thick'),
    drem: n('drem'),
    oDurPct: n('o_dur_pct'),
    oStay: n('o_stay'),
    trac: n('trac'),
    mSoft: n('m_soft'),
    flexStiff: n('flex_stiff'),
    torsRigid: n('tors_rigid'),
    upFoam: n('up_foam'),
    myApprox: n('my_approx'),
    minus: s('minus'),
    conclusion: s('conclusion'),
    reBuy: s('re_buy'),
    foam: s('foam'),
    hasPlate: r.has_plate == null ? null : (r.has_plate as boolean),
    hasRocker: r.has_rocker == null ? null : (r.has_rocker as boolean),
    categories: Array.isArray(r.categories) ? (r.categories as string[]) : [],
  };
}
