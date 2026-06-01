<script lang="ts" module>
  import {
    ALL_COLUMNS,
    COLUMN_META,
    DEFAULT_VISIBLE,
    type ColumnKey,
  } from '$lib/columns';
  const LS_KEY = 'shodb.columns';

  export function loadVisibleColumns(): ColumnKey[] {
    if (typeof window === 'undefined') return DEFAULT_VISIBLE;
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return DEFAULT_VISIBLE;
      const arr = JSON.parse(raw) as unknown;
      if (!Array.isArray(arr)) return DEFAULT_VISIBLE;
      const valid = arr.filter((k): k is ColumnKey =>
        ALL_COLUMNS.includes(k as ColumnKey),
      );
      for (const k of ALL_COLUMNS) {
        if (COLUMN_META[k].alwaysOn && !valid.includes(k)) valid.push(k);
      }
      return valid.length ? valid : DEFAULT_VISIBLE;
    } catch {
      return DEFAULT_VISIBLE;
    }
  }
</script>

<script lang="ts">
  import {
    COLUMN_GROUP_LABEL,
    type ColumnGroup,
  } from '$lib/columns';

  interface Props {
    visible: ColumnKey[];
    onChange: (next: ColumnKey[]) => void;
  }
  let { visible, onChange }: Props = $props();

  let open = $state(false);
  let ref = $state<HTMLDivElement | null>(null);

  $effect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref && !ref.contains(e.target as Node)) open = false;
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  });

  function persist(next: ColumnKey[]) {
    const ordered = ALL_COLUMNS.filter((k) => next.includes(k));
    onChange(ordered);
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(ordered));
    } catch {
      /* ignore */
    }
  }
  function toggle(k: ColumnKey) {
    if (COLUMN_META[k].alwaysOn) return;
    persist(visible.includes(k) ? visible.filter((x) => x !== k) : [...visible, k]);
  }
  const reset = () => persist(DEFAULT_VISIBLE);
  const showAll = () => persist(ALL_COLUMNS);
  const hideAll = () => persist(ALL_COLUMNS.filter((k) => COLUMN_META[k].alwaysOn));

  const groups = $derived.by(() => {
    const g: Record<ColumnGroup, ColumnKey[]> = {
      identity: [], energy: [], feel: [], outsole: [],
      geomHeight: [], geomWidth: [], materials: [], value: [], fit: [],
    };
    for (const k of ALL_COLUMNS) g[COLUMN_META[k].group].push(k);
    return g;
  });
</script>

<div bind:this={ref} class="relative">
  <button
    type="button"
    onclick={() => (open = !open)}
    class="text-xs border border-line rounded px-2 py-1.5 hover:bg-panel"
    aria-expanded={open}
  >
    Columns ({visible.length}) ▾
  </button>
  {#if open}
    <div
      class="absolute right-0 top-full mt-1 z-40 w-[20rem] max-h-[28rem] overflow-y-auto rounded border border-line bg-bg shadow-xl p-3 text-xs"
    >
      <div class="flex items-center justify-between mb-2">
        <span class="text-muted uppercase tracking-wider text-[10px]">Show columns</span>
        <div class="flex gap-2 text-[10px]">
          <button onclick={reset} class="text-accent hover:underline">Default</button>
          <button onclick={showAll} class="text-muted hover:text-ink">All</button>
          <button onclick={hideAll} class="text-muted hover:text-ink">None</button>
        </div>
      </div>

      {#each Object.keys(groups) as g (g)}
        <div class="mb-3 last:mb-0">
          <div class="text-[10px] uppercase tracking-wider text-muted mb-1">
            {COLUMN_GROUP_LABEL[g as ColumnGroup]}
          </div>
          <div class="grid grid-cols-2 gap-y-1">
            {#each groups[g as ColumnGroup] as k (k)}
              {@const meta = COLUMN_META[k]}
              {@const on = visible.includes(k)}
              <label
                class={`flex items-center gap-1.5 cursor-pointer ${
                  meta.alwaysOn ? 'opacity-60 cursor-not-allowed' : ''
                }`}
                title={meta.tip}
              >
                <input
                  type="checkbox"
                  checked={on}
                  disabled={meta.alwaysOn}
                  onchange={() => toggle(k)}
                  class="accent-accent"
                />
                <span class="truncate">{meta.label}</span>
              </label>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
