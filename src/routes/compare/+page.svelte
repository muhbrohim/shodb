<script lang="ts">
  import ComparePage from '$lib/components/ComparePage.svelte';
  let { data } = $props();
</script>

<ComparePage allShoes={data.shoes} />
