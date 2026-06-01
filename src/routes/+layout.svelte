<script lang="ts">
  import '../app.css';
  import Logo from '$lib/components/Logo.svelte';
  import NavAuth from '$lib/components/NavAuth.svelte';
  import CompareBar from '$lib/components/CompareBar.svelte';

  let { children } = $props();
</script>

<svelte:head>
  <title>shodb — Sole Database</title>
  <meta name="description" content="A personal, data-first running-shoe database." />
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>

<header class="border-b border-line bg-panel/60 backdrop-blur sticky top-0 z-30">
  <nav class="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6 text-sm">
    <a href="/" class="flex items-center gap-2 font-semibold text-ink">
      <Logo size={20} class="text-ink" />
      <span>
        shodb
        <span class="text-muted font-normal hidden sm:inline"> · sole database</span>
      </span>
    </a>
    <div class="flex gap-3 sm:gap-4 text-muted flex-wrap">
      <a href="/" class="hover:text-ink">Browse</a>
      <a href="/compare" class="hover:text-ink">Compare</a>
      <a href="/insights" class="hover:text-ink">Insights</a>
      <a href="/docs" class="hover:text-ink">Docs</a>
      <a href="/about" class="hover:text-ink">About</a>
    </div>
    <div class="sm:ml-auto text-xs">
      <NavAuth />
    </div>
  </nav>
</header>

<main class="max-w-7xl mx-auto px-4 py-6">
  {@render children?.()}
</main>

<CompareBar />

<footer class="border-t border-line mt-16 py-6 text-xs text-muted text-center">
  shodb · personal data set · not a review site
</footer>
