<script lang="ts">
  import { compare, MAX_COMPARE } from '$lib/compare.svelte';
</script>

{#if compare.ids.length}
  <div
    class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-panel border border-line rounded-full pl-4 pr-2 py-2 flex items-center gap-3 shadow-lg max-w-[95vw]"
  >
    <span class="text-xs text-muted whitespace-nowrap">
      Compare <span class="text-ink font-medium">{compare.ids.length}</span>/{MAX_COMPARE}
    </span>
    <a
      href={`/compare?ids=${compare.ids.join(',')}`}
      class="bg-accent text-bg text-xs font-medium px-3 py-1.5 rounded-full hover:opacity-90"
    >
      Compare →
    </a>
    <button onclick={() => compare.clear()} class="text-muted text-xs hover:text-ink px-2">
      clear
    </button>
  </div>
{/if}
