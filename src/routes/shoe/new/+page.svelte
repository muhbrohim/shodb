<script lang="ts">
  import ShoeForm from '$lib/components/ShoeForm.svelte';
  let { data } = $props();
</script>

<ShoeForm mode="create" meta={data.meta} />
