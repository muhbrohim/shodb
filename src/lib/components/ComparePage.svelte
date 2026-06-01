<script lang="ts">
  import type { Shoe } from '$lib/types';
  import { formatIdr, formatGrams, formatMm } from '$lib/format';
  import { compare } from '$lib/compare.svelte';
  import { COLUMN_META, getField, type ColumnKey } from '$lib/columns';
  import { page } from '$app/stores';

  interface Props { allShoes: Shoe[] }
  let { allShoes }: Props = $props();

  const COLORS = ['#7dd3fc', '#fca5a5', '#86efac', '#fcd34d'];

  const AXES: { key: keyof Shoe; label: string; max: number }[] = [
    { key: 'her', label: 'Heel ER', max: 85 },
    { key: 'fer', label: 'Fore ER', max: 85 },
    { key: 'hsa', label: 'Heel SA', max: 170 },
    { key: 'fsa', label: 'Fore SA', max: 160 },
    { key: 'trac', label: 'Traction', max: 1 },
    { key: 'mSoft', label: 'Softness', max: 50 },
  ];

  const DIFF_COLUMNS: { key: ColumnKey; better: 'higher' | 'lower' | 'neutral' }[] = [
    { key: 'her', better: 'higher' }, { key: 'fer', better: 'higher' },
    { key: 'avgEr', better: 'higher' }, { key: 'hsa', better: 'higher' },
    { key: 'fsa', better: 'higher' }, { key: 'weightG', better: 'lower' },
    { key: 'priceIdr', better: 'lower' }, { key: 'valueIdx', better: 'higher' },
    { key: 'drop', better: 'neutral' }, { key: 'heel', better: 'higher' },
    { key: 'fore', better: 'higher' }, { key: 'trac', better: 'higher' },
    { key: 'mSoft', better: 'neutral' }, { key: 'flexStiff', better: 'neutral' },
    { key: 'torsRigid', better: 'higher' }, { key: 'oDurPct', better: 'higher' },
    { key: 'oStay', better: 'higher' }, { key: 'upFoam', better: 'neutral' },
  ];

  // URL ids take priority; sync to store on first mount.
  $effect(() => {
    const raw = $page.url.searchParams.get('ids');
    if (raw) {
      const ids = raw.split(',').filter(Boolean).slice(0, 4);
      if (ids.length) compare.set(ids);
    }
  });

  const shoes = $derived(
    compare.ids
      .map((id) => allShoes.find((s) => s.id === id))
      .filter((s): s is Shoe => !!s),
  );

  // Radar layout
  const RADAR_SIZE = 380;
  const cx = RADAR_SIZE / 2;
  const cy = RADAR_SIZE / 2;
  const R = RADAR_SIZE / 2 - 40;

  function axisPoint(i: number, n: number, frac: number) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: cx + Math.cos(a) * R * frac, y: cy + Math.sin(a) * R * frac };
  }
  function polygon(values: number[]) {
    return values
      .map((v, i) => {
        const p = axisPoint(i, values.length, v);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
  }

  let copied = $state(false);
  function share() {
    const url = `${location.origin}${location.pathname}?ids=${shoes.map((s) => s.id).join(',')}`;
    navigator.clipboard.writeText(url).then(() => {
      copied = true;
      setTimeout(() => (copied = false), 1500);
    });
  }
</script>

{#if !shoes.length}
  <div class="text-muted">
    <p>No shoes in your compare cart yet. Go to
      <a href="/" class="text-accent">Browse</a> and tick a few.</p>
  </div>
{:else}
  <div class="space-y-8">
    <header class="flex items-center justify-between flex-wrap gap-3">
      <h1 class="text-xl font-semibold">Compare ({shoes.length})</h1>
      <div class="flex gap-2">
        <button onclick={share} class="text-sm border border-line px-3 py-1.5 rounded hover:bg-panel">
          {copied ? 'Copied!' : 'Copy share link'}
        </button>
        <button onclick={() => compare.clear()} class="text-sm text-muted hover:text-ink px-2">Clear</button>
      </div>
    </header>

    <section class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {#each shoes as s, i (s.id)}
        <div class="border border-line rounded p-3 bg-panel">
          <div class="flex items-center gap-2 mb-1">
            <span class="inline-block w-2.5 h-2.5 rounded-full" style={`background: ${COLORS[i]}`}></span>
            <span class="text-xs text-muted">{s.brand}</span>
          </div>
          <a href={`/shoe/${s.id}`} class="text-ink hover:underline">{s.version}</a>
          <div class="text-xs text-muted mt-2 num">
            {formatIdr(s.priceIdr)} · {formatGrams(s.weightG)} · drop {formatMm(s.drop)}
          </div>
        </div>
      {/each}
    </section>

    <section>
      <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Radar (normalized)</h2>
      <div class="border border-line rounded p-4 bg-panel flex flex-col items-center">
        <svg width={RADAR_SIZE} height={RADAR_SIZE} viewBox={`0 0 ${RADAR_SIZE} ${RADAR_SIZE}`}>
          {#each [0.25, 0.5, 0.75, 1] as r (r)}
            <polygon
              points={polygon(AXES.map(() => r))}
              fill="none"
              stroke="#2a2b30"
              stroke-width="1"
            />
          {/each}
          {#each AXES as ax, i (ax.label)}
            {@const p = axisPoint(i, AXES.length, 1)}
            {@const lp = axisPoint(i, AXES.length, 1.15)}
            <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#2a2b30" />
            <text
              x={lp.x} y={lp.y}
              fill="#8a8a93" font-size="11"
              text-anchor="middle" dominant-baseline="middle"
            >{ax.label}</text>
          {/each}
          {#each shoes as s, i (s.id)}
            {@const vals = AXES.map((ax) => {
              const v = s[ax.key] as number | undefined;
              return v == null ? 0 : Math.min(1, v / ax.max);
            })}
            <polygon
              points={polygon(vals)}
              fill={COLORS[i]}
              fill-opacity="0.2"
              stroke={COLORS[i]}
              stroke-width="1.5"
            />
          {/each}
        </svg>
        <div class="mt-2 flex flex-wrap gap-3 text-xs">
          {#each shoes as s, i (s.id)}
            <span class="flex items-center gap-1">
              <span class="inline-block w-2.5 h-2.5 rounded-full" style={`background: ${COLORS[i]}`}></span>
              {s.brand} {s.version}
            </span>
          {/each}
        </div>
      </div>
    </section>

    <section>
      <h2 class="text-sm uppercase tracking-wider text-muted mb-2">
        Diff table (best per row highlighted)
      </h2>
      <div class="overflow-x-auto border border-line rounded">
        <table class="w-full text-sm num">
          <thead class="bg-panel text-muted text-xs">
            <tr>
              <th class="p-2 text-left">Field</th>
              {#each shoes as s (s.id)}
                <th class="p-2 text-right text-ink">{s.brand} {s.version}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each DIFF_COLUMNS as field (field.key)}
              {@const meta = COLUMN_META[field.key]}
              {@const vals = shoes.map((s) => getField(s, field.key) as number | undefined)}
              {@const present = vals.filter((v): v is number => typeof v === 'number')}
              {@const best = present.length && field.better !== 'neutral'
                ? (field.better === 'higher' ? Math.max(...present) : Math.min(...present))
                : null}
              <tr class="border-t border-line/60">
                <td class="p-2 text-muted">{meta.label}</td>
                {#each shoes as s, i (s.id)}
                  {@const v = vals[i]}
                  {@const isBest = v != null && best != null && v === best && present.length > 1}
                  <td class={`p-2 text-right ${isBest ? 'text-accent font-medium' : 'text-ink'}`}>
                    {meta.format ? meta.format(v) : (v == null ? '—' : String(v))}
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>

    <section class="grid sm:grid-cols-2 gap-3">
      {#each shoes as s (s.id)}
        {@const bits = [
          s.conclusion && `+ ${s.conclusion}`,
          s.minus && `− ${s.minus}`,
          s.reBuy && `buy again: ${s.reBuy}`,
        ].filter(Boolean)}
        <div class="border border-line rounded p-3 text-sm">
          <div class="text-muted text-xs mb-1">{s.brand} {s.version} · notes</div>
          {#if bits.length}
            <p>{bits.join(' · ')}</p>
          {:else}
            <p class="text-muted">—</p>
          {/if}
        </div>
      {/each}
    </section>
  </div>
{/if}
