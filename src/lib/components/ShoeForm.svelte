<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/stores';
  import type { Shoe, Meta } from '$lib/types';
  import {
    ALL_COLUMNS,
    COLUMN_META,
    COLUMN_GROUP_LABEL,
    type ColumnGroup,
    type ColumnKey,
  } from '$lib/columns';
  import { TYPE_LABEL } from '$lib/derive';
  import { shoeSlug } from '$lib/slug';
  import { createBrand, createFoam, saveShoe, type SaveShoeInput } from '$lib/mutations';
  import { hasSupabase } from '$lib/supabase/client';

  interface Props {
    initial?: Shoe;
    mode: 'create' | 'edit';
    meta: Meta;
  }
  let { initial, mode, meta }: Props = $props();

  const READONLY: ColumnKey[] = [
    'avgEr', 'avgSa', 'herMinusFer', 'valueIdx',
    'dailyFit', 'maxFit', 'superFit',
  ];
  const NUMERIC_KEYS = ALL_COLUMNS.filter(
    (k) => COLUMN_META[k].numeric && !READONLY.includes(k),
  );
  const FORM_GROUPS: ColumnGroup[] = [
    'energy', 'feel', 'outsole', 'geomHeight', 'geomWidth', 'materials', 'value',
  ];
  const NOTE_KEYS: ('minus' | 'conclusion' | 'reBuy')[] = ['conclusion', 'minus', 'reBuy'];
  const NOTE_LABEL = {
    conclusion: "What's good",
    minus: "What's bad",
    reBuy: 'Would buy again',
  };

  type FormShoe = Partial<Shoe>;
  let form = $state<FormShoe>({
    ...initial,
    hasPlate: initial?.hasPlate ?? null,
    hasRocker: initial?.hasRocker ?? null,
  });
  let cats = $state<string[]>(initial?.categories ?? []);
  let brands = $state<string[]>(meta.brands);
  let foams = $state<string[]>(meta.foams);
  let busy = $state(false);
  let err = $state<string | null>(null);
  let addingBrand = $state(false);
  let addingFoam = $state(false);
  let newBrand = $state('');
  let newFoam = $state('');
  let newCat = $state('');

  const user = $derived($page.data.user);
  const allCats = $derived(
    Array.from(new Set([...(meta.categories ?? []), ...cats])).sort(),
  );
  const id = $derived(
    mode === 'edit'
      ? initial!.id
      : form.brand && form.version
        ? shoeSlug(form.brand, form.version)
        : '',
  );

  function patch<K extends keyof FormShoe>(k: K, v: FormShoe[K]) {
    form = { ...form, [k]: v };
  }

  async function onAddBrand() {
    if (!newBrand.trim()) return;
    try {
      const created = await createBrand(newBrand);
      if (!brands.includes(created)) brands = [...brands, created].sort();
      patch('brand', created);
      addingBrand = false;
      newBrand = '';
    } catch (e) {
      err = e instanceof Error ? e.message : String(e);
    }
  }
  async function onAddFoam() {
    if (!newFoam.trim()) return;
    try {
      const created = await createFoam(newFoam);
      if (!foams.includes(created)) foams = [...foams, created].sort();
      patch('foam', created);
      addingFoam = false;
      newFoam = '';
    } catch (e) {
      err = e instanceof Error ? e.message : String(e);
    }
  }

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    err = null;
    if (!user) {
      err = 'You must be signed in.';
      return;
    }
    if (!form.brand || !form.version) {
      err = 'Brand and Model are required.';
      return;
    }
    if (!id) {
      err = 'Could not derive a slug from brand + model.';
      return;
    }
    busy = true;
    try {
      const input: SaveShoeInput = {
        ...form,
        id,
        brand: form.brand,
        version: form.version,
      };
      await saveShoe(input, cats, { actorId: user.id, isNew: mode === 'create' });
      await invalidateAll();
      await goto(`/shoe/${id}`);
    } catch (e) {
      err = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }
</script>

<form onsubmit={onSubmit} class="space-y-8 max-w-3xl">
  <header class="flex items-baseline justify-between">
    <h1 class="text-xl font-semibold">
      {mode === 'create' ? 'New shoe' : `Edit · ${initial?.brand} ${initial?.version}`}
    </h1>
    <p class="text-xs text-muted">
      id: <code class="font-mono">{id || '—'}</code>
    </p>
  </header>

  {#if !hasSupabase}
    <p class="text-xs text-amber-300 border border-amber-700/60 rounded p-2">
      Supabase not configured — saving will fail.
    </p>
  {/if}

  <section>
    <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Identity</h2>
    <div class="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-2">
      <label class="block text-xs">
        <span class="block uppercase tracking-wider text-muted mb-1">Brand *</span>
        <div class="flex gap-1">
          <select
            value={form.brand ?? ''}
            onchange={(e) => patch('brand', (e.currentTarget as HTMLSelectElement).value)}
            required
            class="input flex-1"
          >
            <option value="">—</option>
            {#each brands as b (b)}
              <option value={b}>{b}</option>
            {/each}
          </select>
          <button
            type="button"
            onclick={() => (addingBrand = !addingBrand)}
            class="text-xs px-2 border border-line rounded text-muted hover:text-ink"
            title="Add brand"
          >+</button>
        </div>
        {#if addingBrand}
          <div class="mt-1 flex gap-1">
            <input bind:value={newBrand} class="input flex-1" placeholder="brand name" />
            <button type="button" onclick={onAddBrand} class="text-xs px-2 bg-accent text-bg rounded">
              Add
            </button>
          </div>
        {/if}
      </label>

      <label class="block text-xs">
        <span class="block uppercase tracking-wider text-muted mb-1">Model *</span>
        <input
          value={form.version ?? ''}
          oninput={(e) => patch('version', (e.currentTarget as HTMLInputElement).value)}
          required
          class="input"
        />
      </label>

      <label class="block text-xs">
        <span class="block uppercase tracking-wider text-muted mb-1">Type</span>
        <select
          value={form.type ?? ''}
          onchange={(e) =>
            patch('type', (e.currentTarget as HTMLSelectElement).value || undefined)}
          class="input"
        >
          <option value="">—</option>
          {#each Object.entries(TYPE_LABEL) as [k, lbl] (k)}
            <option value={k}>{k} · {lbl}</option>
          {/each}
        </select>
      </label>
    </div>
  </section>

  {#each FORM_GROUPS as g (g)}
    {@const keys = NUMERIC_KEYS.filter((k) => COLUMN_META[k].group === g)}
    {@const hasFoam = g === 'materials'}
    {#if keys.length || hasFoam}
      <section>
        <h2 class="text-sm uppercase tracking-wider text-muted mb-2">
          {COLUMN_GROUP_LABEL[g]}
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-2">
          {#each keys as k (k)}
            <label class="block text-xs">
              <span class="block uppercase tracking-wider text-muted mb-1">
                {COLUMN_META[k].label}
              </span>
              <input
                type="number"
                step="any"
                value={String((form as Record<string, unknown>)[k] ?? '')}
                oninput={(e) => {
                  const v = (e.currentTarget as HTMLInputElement).value;
                  patch(k as keyof FormShoe, (v === '' ? undefined : Number(v)) as never);
                }}
                class="input num"
              />
            </label>
          {/each}
          {#if hasFoam}
            <label class="block text-xs">
              <span class="block uppercase tracking-wider text-muted mb-1">Midsole foam</span>
              <div class="flex gap-1">
                <select
                  value={form.foam ?? ''}
                  onchange={(e) =>
                    patch('foam', (e.currentTarget as HTMLSelectElement).value || undefined)}
                  class="input flex-1"
                >
                  <option value="">—</option>
                  {#each foams as f2 (f2)}
                    <option value={f2}>{f2}</option>
                  {/each}
                </select>
                <button
                  type="button"
                  onclick={() => (addingFoam = !addingFoam)}
                  class="text-xs px-2 border border-line rounded text-muted hover:text-ink"
                >+</button>
              </div>
              {#if addingFoam}
                <div class="mt-1 flex gap-1">
                  <input bind:value={newFoam} class="input flex-1" placeholder="foam name" />
                  <button type="button" onclick={onAddFoam} class="text-xs px-2 bg-accent text-bg rounded">
                    Add
                  </button>
                </div>
              {/if}
            </label>
          {/if}
        </div>
      </section>
    {/if}
  {/each}

  <section>
    <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Pre-requisites</h2>
    <div class="grid grid-cols-2 md:grid-cols-3 gap-x-3 gap-y-2">
      {#each [{ k: 'hasPlate' as const, lbl: 'Has plate?' }, { k: 'hasRocker' as const, lbl: 'Has rocker?' }] as tri (tri.k)}
        <label class="block text-xs">
          <span class="block uppercase tracking-wider text-muted mb-1">{tri.lbl}</span>
          <div class="flex gap-1">
            {#each [{ v: null, lbl: 'Unknown' }, { v: true, lbl: 'Yes' }, { v: false, lbl: 'No' }] as opt (String(opt.v))}
              {@const on = (form[tri.k] ?? null) === opt.v}
              <button
                type="button"
                onclick={() => patch(tri.k, opt.v as never)}
                class={`text-xs px-2 py-1 rounded border ${on ? 'bg-accent text-bg border-accent' : 'border-line text-muted hover:text-ink'}`}
              >
                {opt.lbl}
              </button>
            {/each}
          </div>
        </label>
      {/each}
    </div>
  </section>

  <section>
    <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Categories</h2>
    <div class="flex flex-wrap gap-1">
      {#each allCats as c (c)}
        {@const on = cats.includes(c)}
        <button
          type="button"
          onclick={() => (cats = on ? cats.filter((x) => x !== c) : [...cats, c])}
          class={`text-xs px-2 py-1 rounded border ${on ? 'bg-accent text-bg border-accent' : 'border-line text-muted hover:text-ink'}`}
        >
          {c}
        </button>
      {/each}
      <span class="inline-flex items-center gap-1">
        <input
          bind:value={newCat}
          placeholder="+ category"
          class="text-xs px-2 py-1 border border-line rounded bg-panel w-28"
        />
        <button
          type="button"
          onclick={() => {
            const t = newCat.trim().toUpperCase();
            if (t && !cats.includes(t)) cats = [...cats, t];
            newCat = '';
          }}
          class="text-xs px-2 py-1 border border-line rounded text-muted hover:text-ink"
        >Add</button>
      </span>
    </div>
  </section>

  <section>
    <h2 class="text-sm uppercase tracking-wider text-muted mb-2">Owner notes</h2>
    <div class="space-y-2">
      {#each NOTE_KEYS as k (k)}
        <label class="block text-xs">
          <span class="block uppercase tracking-wider text-muted mb-1">{NOTE_LABEL[k]}</span>
          <textarea
            value={String((form as Record<string, unknown>)[k] ?? '')}
            oninput={(e) =>
              patch(k as keyof FormShoe, (e.currentTarget as HTMLTextAreaElement).value as never)}
            rows={2}
            class="input"
          ></textarea>
        </label>
      {/each}
    </div>
  </section>

  {#if err}
    <p class="text-xs text-rose-400 border border-rose-900/60 rounded p-2">{err}</p>
  {/if}

  <div class="flex gap-2 sticky bottom-2 bg-bg/90 backdrop-blur p-3 border border-line rounded">
    <button
      type="submit"
      disabled={busy || !user}
      class="bg-accent text-bg rounded px-4 py-2 font-medium disabled:opacity-50"
    >
      {busy ? 'Saving…' : mode === 'create' ? 'Create shoe' : 'Save changes'}
    </button>
    <button
      type="button"
      onclick={() => history.back()}
      class="border border-line rounded px-4 py-2 hover:bg-panel"
    >Cancel</button>
    {#if !user}
      <span class="text-xs text-muted ml-2 self-center">Sign in to save.</span>
    {/if}
  </div>
</form>
