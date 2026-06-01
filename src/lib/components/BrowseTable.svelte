<script lang="ts">
  import type { Shoe, Meta, Filters } from '$lib/types';
  import { EMPTY_FILTERS } from '$lib/types';
  import { applyFilters, sortShoes, type SortKey } from '$lib/filter';
  import { compare, MAX_COMPARE } from '$lib/compare.svelte';
  import { TYPE_LABEL } from '$lib/derive';
  import {
    ALL_COLUMNS,
    COLUMN_META,
    DEFAULT_VISIBLE,
    getField,
    type ColumnKey,
  } from '$lib/columns';
  import { computeThresholds, getBandLabel } from '$lib/bands';
  import HeaderTip from './HeaderTip.svelte';
  import ColumnPicker, { loadVisibleColumns } from './ColumnPicker.svelte';
  import { page } from '$app/stores';

  interface Props {
    shoes: Shoe[];
    meta: Meta;
  }
  let { shoes, meta }: Props = $props();

  let f = $state<Filters>({ ...EMPTY_FILTERS });
  let sortKey = $state<SortKey>('avgEr');
  let sortDir = $state<'asc' | 'desc'>('desc');
  let visible = $state<ColumnKey[]>(DEFAULT_VISIBLE);

  $effect(() => {
    visible = loadVisibleColumns();
  });

  const user = $derived($page.data.user);
  const filtered = $derived(applyFilters(shoes, f));
  const rows = $derived(sortShoes(filtered, sortKey, sortDir));
  const visibleCols = $derived(ALL_COLUMNS.filter((k) => visible.includes(k)));
  const thresholds = $derived(computeThresholds(shoes));

  function toggleSort(k: ColumnKey) {
    const sk = k as unknown as SortKey;
    if (sortKey === sk) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortKey = sk;
      sortDir = COLUMN_META[k].numeric ? 'desc' : 'asc';
    }
  }

  function reset() {
    f = { ...EMPTY_FILTERS };
  }

  function toggleArr(arr: string[], v: string): string[] {
    return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
  }
</script>

<div class="grid md:grid-cols-[260px_1fr] gap-6">
  <aside
    class="space-y-5 text-sm md:sticky md:top-16 md:self-start md:max-h-[calc(100vh-5rem)] md:overflow-y-auto md:pr-1"
  >
    <div>
      <label class="block text-xs uppercase tracking-wider text-muted mb-1" for="q">
        Search
      </label>
      <input
        id="q"
        bind:value={f.q}
        placeholder="brand, model, foam…"
        class="w-full bg-panel border border-line rounded px-3 py-2 outline-none focus:border-accent"
      />
    </div>

    {#each [{ label: 'Brand', key: 'brands', options: meta.brands, render: (o: string) => o }, { label: 'Type', key: 'types', options: meta.types, render: (o: string) => `${o} · ${TYPE_LABEL[o] ?? ''}`.trim() }, { label: 'Foam', key: 'foams', options: meta.foams, render: (o: string) => o }, { label: 'Category', key: 'categories', options: meta.categories, render: (o: string) => o }] as group (group.key)}
      {#if group.options.length}
        <div>
          <div class="text-xs uppercase tracking-wider text-muted mb-1">{group.label}</div>
          <div class="flex flex-wrap gap-1">
            {#each group.options as o (o)}
              {@const arr = f[group.key as 'brands' | 'types' | 'foams' | 'categories']}
              {@const on = arr.includes(o)}
              <button
                onclick={() => {
                  f = { ...f, [group.key]: toggleArr(arr, o) } as Filters;
                }}
                class={`text-xs px-2 py-1 rounded border transition ${on ? 'bg-accent text-bg border-accent' : 'border-line text-muted hover:text-ink'}`}
              >
                {group.render(o)}
              </button>
            {/each}
          </div>
        </div>
      {/if}
    {/each}

    {#each [{ label: 'Max Price (IDR)', key: 'priceMax', ph: 'e.g. 3000000' }, { label: 'Max Weight (g)', key: 'weightMax', ph: 'e.g. 250' }, { label: 'Min Heel ER %', key: 'herMin', ph: 'e.g. 65' }, { label: 'Min Fore ER %', key: 'ferMin', ph: 'e.g. 65' }] as nf (nf.key)}
      <div>
        <label class="block text-xs uppercase tracking-wider text-muted mb-1" for={nf.key}>
          {nf.label}
        </label>
        <input
          id={nf.key}
          type="number"
          value={f[nf.key as 'priceMax' | 'weightMax' | 'herMin' | 'ferMin'] ?? ''}
          placeholder={nf.ph}
          oninput={(e) => {
            const v = (e.currentTarget as HTMLInputElement).value;
            f = { ...f, [nf.key]: v === '' ? undefined : Number(v) } as Filters;
          }}
          class="w-full bg-panel border border-line rounded px-2 py-1.5 outline-none focus:border-accent num"
        />
      </div>
    {/each}

    <div class="grid grid-cols-2 gap-2">
      {#each [{ label: 'Min Drop', key: 'dropMin' }, { label: 'Max Drop', key: 'dropMax' }] as nf (nf.key)}
        <div>
          <label class="block text-xs uppercase tracking-wider text-muted mb-1" for={nf.key}>
            {nf.label}
          </label>
          <input
            id={nf.key}
            type="number"
            value={f[nf.key as 'dropMin' | 'dropMax'] ?? ''}
            oninput={(e) => {
              const v = (e.currentTarget as HTMLInputElement).value;
              f = { ...f, [nf.key]: v === '' ? undefined : Number(v) } as Filters;
            }}
            class="w-full bg-panel border border-line rounded px-2 py-1.5 outline-none focus:border-accent num"
          />
        </div>
      {/each}
    </div>

    <button
      onclick={reset}
      class="w-full border border-line rounded px-3 py-2 hover:bg-panel"
    >
      Reset filters
    </button>
  </aside>

  <section>
    <div class="flex items-baseline justify-between mb-3 gap-3 flex-wrap">
      <h1 class="text-lg font-semibold">
        {rows.length}
        <span class="text-muted font-normal">of {shoes.length} shoes</span>
      </h1>
      <div class="flex items-center gap-3">
        {#if user}
          <a
            href="/shoe/new"
            class="text-xs px-2 py-1 rounded bg-accent text-bg font-medium hover:opacity-90"
          >
            + New shoe
          </a>
        {/if}
        <p class="text-xs text-muted">
          data {meta.generatedAt} · compare {compare.ids.length}/{MAX_COMPARE}
        </p>
        <ColumnPicker {visible} onChange={(v) => (visible = v)} />
      </div>
    </div>

    <div class="overflow-x-auto border border-line rounded-lg">
      <table class="w-full text-sm num">
        <thead class="bg-panel text-muted text-xs sticky top-0">
          <tr>
            <th class="p-2 text-left w-10"></th>
            {#each visibleCols as k (k)}
              {@const cmeta = COLUMN_META[k]}
              {@const active = sortKey === (k as unknown as SortKey)}
              {@const arrow = active ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
              <th
                class={`p-2 select-none cursor-pointer ${cmeta.align === 'right' ? 'text-right' : cmeta.align === 'center' ? 'text-center' : 'text-left'}`}
                onclick={() => toggleSort(k)}
              >
                <HeaderTip
                  label={`${cmeta.label}${arrow}`}
                  code={cmeta.code}
                  tip={cmeta.tip}
                  learnMoreHref={`/docs/metrics#${k}`}
                  align={cmeta.align}
                />
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as s (s.id)}
            {@const checked = compare.has(s.id)}
            {@const disabled = !checked && compare.ids.length >= MAX_COMPARE}
            <tr class="border-t border-line/60 hover:bg-panel/50">
              <td class="p-2 text-center">
                <input
                  type="checkbox"
                  {checked}
                  {disabled}
                  onchange={() => compare.toggle(s.id)}
                  aria-label="Add to compare"
                />
              </td>
              {#each visibleCols as k (k)}
                {@const cmeta = COLUMN_META[k]}
                {@const v = getField(s, k)}
                {@const align = cmeta.align === 'right' ? 'text-right' : cmeta.align === 'center' ? 'text-center' : 'text-left'}
                {#if k === 'version'}
                  <td class="p-2">
                    <a href={`/shoe/${s.id}`} class="text-accent hover:underline">
                      {s.version}
                    </a>
                  </td>
                {:else if k === 'brand'}
                  <td class="p-2 text-ink">{s.brand}</td>
                {:else if k === 'type'}
                  {@const t = s.type}
                  {@const full = t ? TYPE_LABEL[t] : undefined}
                  <td
                    class={`p-2 ${align} text-muted`}
                    title={full ? `${t} · ${full}` : (t ?? '')}
                  >
                    {t ?? '—'}
                  </td>
                {:else}
                  {@const display = cmeta.format ? cmeta.format(v) : String(v ?? '—')}
                  {@const band = getBandLabel(k, v, thresholds)}
                  {@const muted = k === 'foam' || k === 'valueIdx'}
                  <td class={`p-2 ${align} ${muted ? 'text-muted' : ''}`}>
                    <span>{display}</span>
                    {#if band}
                      <span
                        class="ml-1 align-middle inline-block px-1 py-px text-[9px] uppercase tracking-wider text-muted border border-line rounded"
                        title={`Band: ${band} (tertile of population)`}
                      >
                        {band}
                      </span>
                    {/if}
                  </td>
                {/if}
              {/each}
            </tr>
          {/each}
          {#if !rows.length}
            <tr>
              <td colspan={visibleCols.length + 1} class="p-8 text-center text-muted">
                No shoes match your filters.
              </td>
            </tr>
          {/if}
        </tbody>
      </table>
    </div>
  </section>
</div>
