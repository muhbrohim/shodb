<script lang="ts">
  interface Props {
    size?: number;
    accent?: string;
    class?: string;
  }
  let { size = 22, accent = '#7dd3fc', class: cls = '' }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  aria-hidden="true"
  class={cls}
>
  <rect x="7" y="7" width="14" height="14" rx="3" fill={accent} />
  <rect
    x="3"
    y="3"
    width="14"
    height="14"
    rx="3"
    stroke="currentColor"
    stroke-width="1.5"
    fill="none"
  />
</svg>
