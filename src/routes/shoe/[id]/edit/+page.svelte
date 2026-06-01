<script lang="ts">
  import ShoeForm from '$lib/components/ShoeForm.svelte';
  let { data } = $props();
</script>

<ShoeForm mode="edit" initial={data.shoe} meta={data.meta} />
