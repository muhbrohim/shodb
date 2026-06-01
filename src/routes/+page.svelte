<script lang="ts">
  import BrowseTable from '$lib/components/BrowseTable.svelte';
  let { data } = $props();
</script>

<BrowseTable shoes={data.shoes} meta={data.meta} />
