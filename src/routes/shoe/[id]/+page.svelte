<script lang="ts">
  import ShoeDetail from '$lib/components/ShoeDetail.svelte';
  let { data } = $props();
</script>

<ShoeDetail shoe={data.shoe} all={data.all} />
