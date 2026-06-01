<script lang="ts">
  import type { Shoe } from '$lib/types';
  import { formatPct } from '$lib/format';
  import { similar, TYPE_LABEL } from '$lib/derive';
  import { compare } from '$lib/compare.svelte';
  import { COLUMN_META, getField, type ColumnKey, type ColumnGroup } from '$lib/columns';
  import { computeAllFits, PROFILE_LABEL, type ProfileKey } from '$lib/preferences';
  import HeaderTip from './HeaderTip.svelte';
  import RevisionsPanel from './RevisionsPanel.svelte';
  import { softDeleteShoe } from '$lib/mutations';
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/stores';

  interface Props {
    shoe: Shoe;
    all: Shoe[];
  }
  let { shoe, all }: Props = $props();

  const SECTIONS: { title: string; group: ColumnGroup; cols: ColumnKey[] }[] = [
    { title: 'Energy & shock', group: 'energy', cols: ['her', 'fer', 'avgEr', 'hsa', 'fsa', 'avgSa', 'herMinusFer'] },
    { title: 'Feel & stiffness', group: 'feel', cols: ['mSoft', 'flexStiff', 'torsRigid'] },
    { title: 'Outsole', group: 'outsole', cols: ['oDurPct', 'oStay', 'trac'] },
    { title: 'Geometry — heights', group: 'geomHeight', cols: ['weightG', 'myApprox', 'heel', 'fore', 'drop', 'drem', 'oThick'] },
    { title: 'Geometry — widths', group: 'geomWidth', cols: ['mFore', 'width', 'toe', 'upFoam'] },
    { title: 'Value', group: 'value', cols: ['priceIdr', 'valueIdx'] },
  ];

  const user = $derived($page.data.user);
  const sim = $derived(similar(shoe, all, 5));
  const sameBrand = $derived(
    all.filter((s) => s.brand === shoe.brand && s.id !== shoe.id).slice(0, 6),
  );
  const sameFoam = $derived(
    shoe.foam ? all.filter((s) => s.foam === shoe.foam && s.id !== shoe.id).slice(0, 6) : [],
  );
  const fits = $derived(computeAllFits(shoe, all));
  const checked = $derived(compare.has(shoe.id));

  let confirming = $state(false);
  let deleting = $state(false);

  async function onDelete() {
    deleting = true;
    try {
      await softDeleteShoe(shoe.id, user?.id ?? null);
      await invalidateAll();
      await goto('/');
    } catch (e) {
      alert(`Delete failed: ${e instanceof Error ? e.message : String(e)}`);
      deleting = false;
    }
  }

  const PROFILES: ProfileKey[] = ['daily', 'max', 'super'];
</script>

<div class="space-y-8">
  <header class="flex items-start justify-between flex-wrap gap-4">
    <div>
      <p class="text-muted text-sm">{shoe.brand}</p>
      <h1 class="text-3xl font-semibold">{shoe.version}</h1>
      <div class="mt-2 flex items-center gap-2 flex-wrap text-xs">
        {#if shoe.type}
          <span class="px-2 py-0.5 bg-panel border border-line rounded" title={TYPE_LABEL[shoe.type] ?? shoe.type}>
            {shoe.type}
          </span>
        {/if}
        {#if shoe.foam}
          <span class="px-2 py-0.5 bg-panel border border-line rounded">Foam: {shoe.foam}</span>
        {/if}
        {#if shoe.hasPlate != null}
          <span class="px-2 py-0.5 bg-panel border border-line rounded" title="Has a stiffening plate in the midsole">
            {shoe.hasPlate ? 'Plate' : 'No plate'}
          </span>
        {/if}
        {#if shoe.hasRocker != null}
          <span class="px-2 py-0.5 bg-panel border border-line rounded" title="Has a forefoot rocker geometry">
            {shoe.hasRocker ? 'Rocker' : 'No rocker'}
          </span>
        {/if}
        {#each shoe.categories ?? [] as c (c)}
          <span class="px-2 py-0.5 border border-line rounded text-muted">{c}</span>
        {/each}
      </div>
    </div>
    <div class="flex gap-2 items-center flex-wrap">
      <button
        onclick={() => compare.toggle(shoe.id)}
        class={`text-sm px-3 py-1.5 rounded border ${checked ? 'bg-accent text-bg border-accent' : 'border-line hover:bg-panel'}`}
      >
        {checked ? 'In compare ✓' : '+ Add to compare'}
      </button>
      {#if user}
        <a href={`/shoe/${shoe.id}/edit`} class="text-sm px-3 py-1.5 rounded border border-line hover:bg-panel">
          Edit
        </a>
        {#if !confirming}
          <button
            onclick={() => (confirming = true)}
            class="text-sm px-3 py-1.5 rounded border border-rose-900/60 text-rose-300 hover:bg-rose-900/20"
            type="button"
          >Delete</button>
        {:else}
          <span class="flex gap-1 items-center text-xs">
            <span class="text-muted">Sure?</span>
            <button type="button" onclick={onDelete} disabled={deleting}
              class="px-2 py-1 bg-rose-700 text-white rounded disabled:opacity-50">
              {deleting ? '…' : 'Yes, delete'}
            </button>
            <button type="button" onclick={() => (confirming = false)}
              class="px-2 py-1 border border-line rounded text-muted">Cancel</button>
          </span>
        {/if}
      {/if}
      <a href="/" class="text-sm text-muted hover:text-ink">← Back</a>
    </div>
  </header>

  {#each SECTIONS as sec (sec.group)}
    <section>
      <h2 class="text-sm uppercase tracking-wider text-muted mb-2">{sec.title}</h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-px bg-line border border-line rounded overflow-hidden">
        {#each sec.cols as k (k)}
          {@const m = COLUMN_META[k]}
          {@const v = getField(shoe, k)}
          {@const display = m.format ? m.format(v) : String(v ?? '—')}
          <div class="bg-bg p-3">
            <div class="text-xs text-muted">
              <HeaderTip label={m.label} code={m.code} tip={m.tip} learnMoreHref={`/docs/metrics#${k}`} />
            </div>
            <div class="text-base text-ink num mt-0.5">{display}</div>
          </div>
        {/each}
      </div>
    </section>
  {/each}

  <section>
    <div class="flex items-baseline justify-between mb-2">
      <h2 class="text-sm uppercase tracking-wider text-muted">Profile fit (owner's preferences)</h2>
      <a href="/docs/preferences" class="text-xs text-muted hover:text-accent">
        How is this computed? →
      </a>
    </div>
    <div class="grid sm:grid-cols-3 gap-3">
      {#each PROFILES as p (p)}
        {@const f = fits[p]}
        {@const pct = f.score ?? 0}
        {@const aligned = f.breakdown.filter((b) => b.score != null && b.score >= 0.75)}
        {@const against = f.breakdown.filter((b) => b.score != null && b.score <= 0.25)}
        <div class="border border-line rounded p-3 bg-panel/40">
          <div class="flex items-baseline justify-between">
            <span class="text-ink font-medium">{PROFILE_LABEL[p]}</span>
            <span class="text-2xl text-accent num">{f.score == null ? '—' : f.score}</span>
          </div>
          <div class="mt-2 h-1.5 rounded bg-bg overflow-hidden">
            <div class="h-full bg-accent" style={`width: ${pct}%`}></div>
          </div>
          <p class="text-[10px] text-muted mt-1">
            {Math.round(f.coverage * 100)}% of criteria measured
          </p>
          {#if aligned.length}
            <p class="text-xs text-ink/90 mt-2">
              <span class="text-muted">aligned:</span> {aligned.map((b) => b.label).join(', ')}
            </p>
          {/if}
          {#if against.length}
            <p class="text-xs text-ink/90 mt-1">
              <span class="text-muted">against:</span> {against.map((b) => b.label).join(', ')}
            </p>
          {/if}
        </div>
      {/each}
    </div>
    <p class="text-xs text-muted mt-2">
      Excludes <em>rocker</em> and <em>plate</em> — both are pre-requisites
      in the owner's SUPER profile but are not measured in this dataset.
    </p>
  </section>

  {#if shoe.minus || shoe.conclusion || shoe.reBuy}
    <section>
      <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Owner notes</h2>
      <div class="bg-panel border border-line rounded p-4 text-sm space-y-2">
        {#if shoe.conclusion}<p><span class="text-muted">What's good:</span> {shoe.conclusion}</p>{/if}
        {#if shoe.minus}<p><span class="text-muted">What's bad:</span> {shoe.minus}</p>{/if}
        {#if shoe.reBuy}<p><span class="text-muted">Would buy again:</span> {shoe.reBuy}</p>{/if}
      </div>
    </section>
  {/if}

  {#snippet shoeList(title: string, items: Shoe[])}
    <section>
      <h2 class="text-sm uppercase tracking-wider text-muted mb-2">{title}</h2>
      <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {#each items as s (s.id)}
          <a href={`/shoe/${s.id}`} class="border border-line rounded p-3 hover:bg-panel flex items-baseline justify-between">
            <span>
              <span class="text-muted text-xs">{s.brand}</span>
              <span class="block text-sm text-ink">{s.version}</span>
            </span>
            <span class="text-xs text-muted num">{formatPct(s.avgEr, 1)}</span>
          </a>
        {/each}
      </div>
    </section>
  {/snippet}

  {@render shoeList('Similar shoes', sim)}
  {#if sameBrand.length}{@render shoeList(`More from ${shoe.brand}`, sameBrand)}{/if}
  {#if sameFoam.length}{@render shoeList(`Same foam · ${shoe.foam}`, sameFoam)}{/if}

  <RevisionsPanel shoeId={shoe.id} />
</div>
