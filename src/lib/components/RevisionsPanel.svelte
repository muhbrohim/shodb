<script lang="ts">
  import { fetchRevisions, type RevisionRow } from '$lib/mutations';
  import { hasSupabase } from '$lib/supabase/client';
  import { page } from '$app/stores';

  interface Props {
    shoeId: string;
  }
  let { shoeId }: Props = $props();

  const user = $derived($page.data.user);
  let open = $state(false);
  let data = $state<RevisionRow[] | null>(null);
  let loading = $state(false);
  let err = $state<string | null>(null);

  async function toggle() {
    open = !open;
    if (open && !data && hasSupabase) {
      loading = true;
      err = null;
      try {
        data = await fetchRevisions(shoeId);
      } catch (e) {
        err = e instanceof Error ? e.message : String(e);
      } finally {
        loading = false;
      }
    }
  }

  const OP_LABEL: Record<RevisionRow['op'], string> = {
    insert: 'created',
    update: 'updated',
    delete: 'deleted',
    restore: 'restored',
  };

  let expanded = $state<Record<number, boolean>>({});
</script>

{#if user}
  <section>
    <button
      type="button"
      onclick={toggle}
      class="text-sm uppercase tracking-wider text-muted hover:text-ink"
    >
      {open ? '▾' : '▸'} Revision history
    </button>
    {#if open}
      <div class="mt-2 border border-line rounded">
        {#if loading}<p class="p-3 text-xs text-muted">Loading…</p>{/if}
        {#if err}<p class="p-3 text-xs text-rose-400">Failed: {err}</p>{/if}
        {#if data && data.length === 0}
          <p class="p-3 text-xs text-muted">No revisions recorded.</p>
        {/if}
        {#if data && data.length > 0}
          <ul class="divide-y divide-line/60">
            {#each data as r (r.id)}
              {@const changed = r.changed ?? []}
              <li class="p-3 text-xs">
                <button
                  type="button"
                  onclick={() => (expanded[r.id] = !expanded[r.id])}
                  class="flex items-baseline gap-2 text-left w-full hover:text-ink"
                >
                  <span class="text-ink font-mono">{new Date(r.at).toLocaleString()}</span>
                  <span class="text-muted">·</span>
                  <span class="text-accent">{OP_LABEL[r.op]}</span>
                  {#if changed.length}
                    <span class="text-muted truncate">
                      {changed.slice(0, 6).join(', ')}{changed.length > 6 ? '…' : ''}
                    </span>
                  {/if}
                  <span class="ml-auto text-muted">{expanded[r.id] ? '−' : '+'}</span>
                </button>
                {#if expanded[r.id]}
                  <pre
                    class="mt-2 text-[10px] text-muted overflow-x-auto whitespace-pre-wrap break-all bg-bg p-2 rounded border border-line">{JSON.stringify({ before: r.before, after: r.after }, null, 2)}</pre>
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    {/if}
  </section>
{/if}
