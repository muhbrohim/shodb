<script lang="ts">
  interface Props {
    class?: string;
  }
  let { class: cls = '' }: Props = $props();
</script>

<div class={`animate-pulse rounded bg-panel border border-line ${cls}`}></div>
