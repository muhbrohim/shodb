<script lang="ts">
  import type { Shoe } from '$lib/types';
  import { formatIdr } from '$lib/format';

  interface Props { shoes: Shoe[] }
  let { shoes }: Props = $props();

  function aggregateMean(arr: Shoe[], groupKey: keyof Shoe, valueKey: keyof Shoe) {
    const buckets: Record<string, number[]> = {};
    for (const s of arr) {
      const g = s[groupKey];
      const v = s[valueKey];
      if (!g || typeof v !== 'number') continue;
      (buckets[g as string] ||= []).push(v);
    }
    return Object.entries(buckets)
      .map(([k, vs]) => ({
        label: `${k} (${vs.length})`,
        mean: +(vs.reduce((a, b) => a + b, 0) / vs.length).toFixed(1),
        n: vs.length,
      }))
      .sort((a, b) => b.mean - a.mean);
  }

  function histogram(values: number[], step: number, digits = 0) {
    if (!values.length) return [] as { bin: string; count: number }[];
    const min = Math.floor(Math.min(...values) / step) * step;
    const max = Math.ceil(Math.max(...values) / step) * step;
    const bins: { bin: string; count: number }[] = [];
    for (let x = min; x <= max; x += step) bins.push({ bin: x.toFixed(digits), count: 0 });
    for (const v of values) {
      const idx = Math.floor((v - min) / step);
      if (bins[idx]) bins[idx].count++;
    }
    return bins;
  }

  const byFoam = $derived(aggregateMean(shoes, 'foam', 'her'));
  const byBrand = $derived(aggregateMean(shoes, 'brand', 'her'));
  const dropHist = $derived(
    histogram(shoes.map((s) => s.drop).filter((v): v is number => v != null), 1, 0),
  );
  const priceHist = $derived(
    histogram(
      shoes.map((s) => (s.priceIdr ?? 0) / 1_000_000).filter((v) => v > 0),
      0.5, 1,
    ),
  );

  // HER vs Weight scatter w/ Pareto frontier.
  const herWeight = $derived(
    shoes
      .filter((s) => s.her != null && s.weightG != null)
      .map((s) => ({ x: s.weightG!, y: s.her!, brand: s.brand, version: s.version })),
  );
  const pareto = $derived.by(() => {
    const sorted = [...herWeight].sort((a, b) => a.x - b.x);
    let bestHer = -Infinity;
    const set = new Set<string>();
    for (const p of sorted) {
      if (p.y > bestHer) {
        bestHer = p.y;
        set.add(`${p.brand} ${p.version}`);
      }
    }
    return set;
  });

  // HER vs Price scatter
  const herPrice = $derived(
    shoes
      .filter((s) => s.her != null && s.priceIdr)
      .map((s) => ({
        x: s.priceIdr! / 1_000_000,
        y: s.her!,
        brand: s.brand,
        version: s.version,
      })),
  );

  // Forefoot flare by category
  const FLARE_CAT_ORDER = ['DAILY', 'SUPER', 'MAXIMALIST', 'MEGABLAST', 'RACERS', 'HYPED'];
  const flareByCat = $derived.by(() => {
    const buckets: Record<string, number[]> = {};
    for (const s of shoes) {
      if (s.upFoam == null) continue;
      for (const c of s.categories ?? []) {
        if (!FLARE_CAT_ORDER.includes(c)) continue;
        (buckets[c] ||= []).push(s.upFoam);
      }
    }
    return FLARE_CAT_ORDER
      .filter((c) => buckets[c]?.length)
      .map((c) => {
        const vs = buckets[c];
        const mean = vs.reduce((a, b) => a + b, 0) / vs.length;
        return {
          label: `${c} (${vs.length})`,
          mean: +mean.toFixed(1),
          min: +Math.min(...vs).toFixed(1),
          max: +Math.max(...vs).toFixed(1),
        };
      });
  });

  // Scatter helpers
  const SC_W = 600, SC_H = 320, PAD = 36;
  function scatterScale(points: { x: number; y: number }[]) {
    if (!points.length) return null;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const xMin = Math.min(...xs), xMax = Math.max(...xs);
    const yMin = Math.min(...ys), yMax = Math.max(...ys);
    return {
      sx: (v: number) =>
        PAD + ((v - xMin) / (xMax - xMin || 1)) * (SC_W - PAD * 2),
      sy: (v: number) =>
        SC_H - PAD - ((v - yMin) / (yMax - yMin || 1)) * (SC_H - PAD * 2),
      xMin, xMax, yMin, yMax,
    };
  }
  const sc1 = $derived(scatterScale(herPrice));
  const sc2 = $derived(scatterScale(herWeight));

  function maxOf(arr: { mean?: number; count?: number }[], k: 'mean' | 'count') {
    return Math.max(1, ...arr.map((x) => (x[k] as number) ?? 0));
  }
</script>

{#snippet bars(items: { label: string; value: number }[], color: string, suffix = '')}
  <div class="border border-line rounded bg-panel p-3 space-y-1">
    {#each items as it (it.label)}
      {@const pct = (it.value / Math.max(1, ...items.map((x) => x.value))) * 100}
      <div class="flex items-center gap-2 text-xs">
        <div class="w-40 truncate text-muted">{it.label}</div>
        <div class="flex-1 h-3 bg-bg rounded overflow-hidden">
          <div class="h-full" style={`width: ${pct}%; background: ${color}`}></div>
        </div>
        <div class="w-12 text-right num text-ink">{it.value}{suffix}</div>
      </div>
    {/each}
  </div>
{/snippet}

{#snippet sectionTitle(t: string)}
  <h2 class="text-sm uppercase tracking-wider text-muted mb-2">{t}</h2>
{/snippet}

<div class="space-y-10">
  <h1 class="text-xl font-semibold">Insights</h1>

  <section>
    {@render sectionTitle('HER vs Price (M IDR)')}
    <div class="border border-line rounded bg-panel p-2">
      {#if sc1}
        <svg viewBox={`0 0 ${SC_W} ${SC_H}`} class="w-full h-auto">
          <g stroke="#2a2b30" stroke-width="1">
            <line x1={PAD} y1={SC_H - PAD} x2={SC_W - PAD} y2={SC_H - PAD} />
            <line x1={PAD} y1={PAD} x2={PAD} y2={SC_H - PAD} />
          </g>
          {#each herPrice as p (p.brand + p.version)}
            <circle cx={sc1.sx(p.x)} cy={sc1.sy(p.y)} r="3" fill="#7dd3fc" fill-opacity="0.7">
              <title>{p.brand} {p.version}: {p.y}% HER · {p.x.toFixed(1)}M IDR</title>
            </circle>
          {/each}
          <text x={PAD} y={SC_H - 8} fill="#8a8a93" font-size="11">
            {sc1.xMin.toFixed(1)}M
          </text>
          <text x={SC_W - PAD} y={SC_H - 8} fill="#8a8a93" font-size="11" text-anchor="end">
            {sc1.xMax.toFixed(1)}M
          </text>
          <text x={4} y={PAD + 4} fill="#8a8a93" font-size="11">{sc1.yMax.toFixed(0)}%</text>
          <text x={4} y={SC_H - PAD} fill="#8a8a93" font-size="11">{sc1.yMin.toFixed(0)}%</text>
        </svg>
      {/if}
    </div>
  </section>

  <section>
    {@render sectionTitle('HER vs Weight (Pareto frontier highlighted)')}
    <div class="border border-line rounded bg-panel p-2">
      {#if sc2}
        <svg viewBox={`0 0 ${SC_W} ${SC_H}`} class="w-full h-auto">
          <g stroke="#2a2b30" stroke-width="1">
            <line x1={PAD} y1={SC_H - PAD} x2={SC_W - PAD} y2={SC_H - PAD} />
            <line x1={PAD} y1={PAD} x2={PAD} y2={SC_H - PAD} />
          </g>
          {#each herWeight as p (p.brand + p.version)}
            {@const isPareto = pareto.has(`${p.brand} ${p.version}`)}
            <circle
              cx={sc2.sx(p.x)} cy={sc2.sy(p.y)} r={isPareto ? 4 : 3}
              fill={isPareto ? '#7dd3fc' : '#3f3f46'}
              fill-opacity={isPareto ? 0.9 : 0.5}
            >
              <title>{p.brand} {p.version}: {p.y}% HER · {p.x}g</title>
            </circle>
          {/each}
          <text x={PAD} y={SC_H - 8} fill="#8a8a93" font-size="11">{sc2.xMin}g</text>
          <text x={SC_W - PAD} y={SC_H - 8} fill="#8a8a93" font-size="11" text-anchor="end">{sc2.xMax}g</text>
          <text x={4} y={PAD + 4} fill="#8a8a93" font-size="11">{sc2.yMax.toFixed(0)}%</text>
          <text x={4} y={SC_H - PAD} fill="#8a8a93" font-size="11">{sc2.yMin.toFixed(0)}%</text>
        </svg>
      {/if}
    </div>
  </section>

  <section>
    {@render sectionTitle('Average HER by foam type (with sample size)')}
    {@render bars(byFoam.map((d) => ({ label: d.label, value: d.mean })), '#7dd3fc', '%')}
  </section>

  <section>
    {@render sectionTitle('Average HER by brand (with sample size)')}
    {@render bars(byBrand.map((d) => ({ label: d.label, value: d.mean })), '#86efac', '%')}
  </section>

  <section>
    {@render sectionTitle('Drop distribution (mm)')}
    {@render bars(dropHist.map((d) => ({ label: `${d.bin} mm`, value: d.count })), '#fcd34d')}
  </section>

  <section>
    {@render sectionTitle('Price distribution (M IDR)')}
    {@render bars(priceHist.map((d) => ({ label: `~${d.bin} M`, value: d.count })), '#fca5a5')}
  </section>

  {#if flareByCat.length}
    <section>
      {@render sectionTitle('Forefoot flare by category — mean (min/max) mm')}
      <div class="border border-line rounded bg-panel p-3 space-y-1">
        {#each flareByCat as f (f.label)}
          {@const mx = maxOf(flareByCat, 'mean')}
          {@const pct = (f.mean / mx) * 100}
          <div class="flex items-center gap-2 text-xs">
            <div class="w-40 truncate text-muted">{f.label}</div>
            <div class="flex-1 h-3 bg-bg rounded overflow-hidden">
              <div class="h-full bg-violet-300" style={`width: ${pct}%`}></div>
            </div>
            <div class="w-28 text-right num text-ink">
              {f.mean} <span class="text-muted">({f.min}–{f.max})</span>
            </div>
          </div>
        {/each}
      </div>
    </section>
  {/if}
</div>
