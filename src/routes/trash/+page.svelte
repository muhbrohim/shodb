<script lang="ts">
  import { restoreShoe } from '$lib/mutations';
  import { invalidateAll } from '$app/navigation';
  import { page } from '$app/stores';

  let { data } = $props();
  const user = $derived($page.data.user);
  let busyId = $state<string | null>(null);

  async function onRestore(id: string) {
    busyId = id;
    try {
      await restoreShoe(id, user?.id ?? null);
      await invalidateAll();
    } catch (e) {
      alert(`Restore failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      busyId = null;
    }
  }
</script>

<article class="max-w-3xl">
  <h1 class="text-xl font-semibold">Trash</h1>
  <p class="text-muted text-sm mt-1">
    Soft-deleted shoes. Restoring puts them back in browse with all data intact.
  </p>

  {#if !data.hasSupabase}
    <p class="text-xs text-amber-300 border border-amber-700/60 rounded p-2 mt-4">
      Supabase not configured.
    </p>
  {:else if data.rows.length === 0}
    <p class="text-muted mt-4">Empty. Nothing has been deleted.</p>
  {:else}
    <ul class="mt-4 divide-y divide-line border border-line rounded">
      {#each data.rows as s (s.id)}
        <li class="flex items-baseline justify-between gap-3 p-3 text-sm">
          <div>
            <span class="text-muted text-xs">{s.brand}</span>
            <span class="block text-ink">{s.version}</span>
            <span class="text-xs text-muted">
              deleted {new Date(s.deleted_at).toLocaleString()}
            </span>
          </div>
          <div class="flex gap-2">
            <a
              href={`/shoe/${s.id}`}
              class="text-xs px-2 py-1 border border-line rounded text-muted hover:text-ink"
            >View</a>
            <button
              type="button"
              onclick={() => onRestore(s.id)}
              disabled={busyId === s.id}
              class="text-xs px-2 py-1 rounded bg-accent text-bg disabled:opacity-50"
            >
              {busyId === s.id ? '…' : 'Restore'}
            </button>
          </div>
        </li>
      {/each}
    </ul>
  {/if}
</article>
