<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label?: string;
    children?: Snippet;
    code?: string;
    tip: string;
    learnMoreHref?: string;
    align?: 'left' | 'right' | 'center';
  }
  let { label, children, code, tip, learnMoreHref, align = 'left' }: Props = $props();

  const justify =
    align === 'right'
      ? 'justify-end'
      : align === 'center'
        ? 'justify-center'
        : 'justify-start';
  const tipPos =
    align === 'right'
      ? 'right-0'
      : align === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'left-0';
</script>

<span class={`relative inline-flex items-center gap-1 group/tip ${justify}`}>
  {#if children}{@render children()}{:else}<span>{label}</span>{/if}
  <button
    type="button"
    tabindex={0}
    aria-label={label ? `Info about ${label}` : 'Info'}
    class="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-line text-[9px] leading-none text-muted hover:text-ink hover:border-muted focus:outline-none focus:text-ink focus:border-accent"
    onclick={(e) => e.stopPropagation()}
  >
    i
  </button>
  <span
    role="tooltip"
    class={`pointer-events-none absolute top-full mt-1 ${tipPos} z-50 w-64 rounded border border-line bg-bg p-2 text-left text-[11px] font-normal leading-snug text-ink shadow-lg opacity-0 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 group-hover/tip:pointer-events-auto group-focus-within/tip:pointer-events-auto transition-opacity`}
  >
    {#if code}
      <span class="block text-[10px] uppercase tracking-wider text-muted mb-1">
        code: <span class="font-mono">{code}</span>
      </span>
    {/if}
    <span class="block">{tip}</span>
    {#if learnMoreHref}
      <a href={learnMoreHref} class="mt-1 inline-block text-[10px] text-accent hover:underline">
        Learn more →
      </a>
    {/if}
  </span>
</span>
