<script lang="ts">
  import InsightsView from '$lib/components/InsightsView.svelte';
  let { data } = $props();
</script>

<InsightsView shoes={data.shoes} />
