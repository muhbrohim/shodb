// Tertile-based descriptive bands.
import type { Shoe } from './types';
import type { ColumnKey } from './columns';

export type BandTier = 'low' | 'mid' | 'high';

export const BAND_LABELS: Partial<Record<ColumnKey, [string, string, string]>> = {
  her: ['Low', 'Mid', 'High'],
  fer: ['Low', 'Mid', 'High'],
  avgEr: ['Low', 'Mid', 'High'],
  hsa: ['Low', 'Mid', 'High'],
  fsa: ['Low', 'Mid', 'High'],
  avgSa: ['Low', 'Mid', 'High'],

  mSoft: ['Firm', 'Balanced', 'Soft'],
  flexStiff: ['Flexible', 'Moderate', 'Stiff'],
  torsRigid: ['Flexible', 'Moderate', 'Rigid'],

  oDurPct: ['Bad', 'Decent', 'Good'],
  oStay: ['Bad', 'Decent', 'Good'],
  trac: ['Bad', 'Decent', 'Good'],

  weightG: ['Light', 'Medium', 'Heavy'],
  heel: ['Low', 'Med', 'High'],
  fore: ['Low', 'Med', 'High'],
  drop: ['Low', 'Med', 'High'],
  drem: ['Low', 'Med', 'High'],
  oThick: ['Thin', 'Medium', 'Thick'],

  mFore: ['Narrow', 'Med', 'Wide'],
  width: ['Narrow', 'Med', 'Wide'],
  toe: ['Narrow', 'Med', 'Wide'],
  upFoam: ['Tucked', 'Neutral', 'Flared'],

  priceIdr: ['Cheap', 'Mid', 'Expensive'],
  valueIdx: ['Bad', 'Decent', 'Good'],

  myApprox: ['Light', 'Medium', 'Heavy'],
};

export type Thresholds = Partial<Record<ColumnKey, [number, number]>>;

export function computeThresholds(shoes: Shoe[]): Thresholds {
  const out: Thresholds = {};
  for (const key of Object.keys(BAND_LABELS) as ColumnKey[]) {
    const vals: number[] = [];
    for (const s of shoes) {
      const v = (s as unknown as Record<string, unknown>)[key];
      if (typeof v === 'number' && !Number.isNaN(v)) vals.push(v);
    }
    if (vals.length < 6) continue;
    vals.sort((a, b) => a - b);
    const q = (p: number) => {
      const idx = (vals.length - 1) * p;
      const lo = Math.floor(idx);
      const hi = Math.ceil(idx);
      if (lo === hi) return vals[lo];
      return vals[lo] + (vals[hi] - vals[lo]) * (idx - lo);
    };
    out[key] = [q(1 / 3), q(2 / 3)];
  }
  return out;
}

export function getBandTier(
  key: ColumnKey,
  value: unknown,
  thresholds: Thresholds,
): BandTier | null {
  if (typeof value !== 'number' || Number.isNaN(value)) return null;
  const t = thresholds[key];
  if (!t) return null;
  if (value <= t[0]) return 'low';
  if (value <= t[1]) return 'mid';
  return 'high';
}

export function getBandLabel(
  key: ColumnKey,
  value: unknown,
  thresholds: Thresholds,
): string | null {
  const tier = getBandTier(key, value, thresholds);
  if (!tier) return null;
  const labels = BAND_LABELS[key];
  if (!labels) return null;
  return labels[tier === 'low' ? 0 : tier === 'mid' ? 1 : 2];
}
