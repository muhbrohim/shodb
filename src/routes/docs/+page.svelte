<script lang="ts">
  const PAGES = [
    { href: '/docs/methodology', title: 'Methodology', blurb: 'How the numbers were collected, what the test rig measures, and what to keep skeptical about.' },
    { href: '/docs/metrics', title: 'Metrics — every column explained', blurb: 'Plain-English definition of every column in the browse table, including the ones friends keep mixing up (bend vs twist, durability vs bond, ER vs SA, flare).' },
    { href: '/docs/preferences', title: "Profile fit — owner's preferences", blurb: "The owner's criteria matrix for DAILY / MAX / SUPER usage profiles and how the per-shoe fit scores are computed. Transparent, opinionated, and not a recommendation for you." },
    { href: '/docs/glossary', title: 'Glossary', blurb: 'Alphabetical list of every term and acronym used on this site.' },
    { href: '/docs/reading-the-data', title: 'Reading the data', blurb: 'How to interpret the browse table, the compare radar, and the insights charts without over-reading the noise.' },
    { href: '/docs/faq', title: 'FAQ', blurb: 'Common questions — "why is X missing a price?", "why no overall rating?", "is shoe Y good?", etc.' },
  ];
</script>

<svelte:head><title>Docs · shodb</title></svelte:head>

<article class="max-w-3xl space-y-6">
  <header>
    <h1 class="text-2xl font-semibold">Docs</h1>
    <p class="text-muted mt-1 text-sm">
      A friendly tour of what every number on this site actually means, and how the
      data was gathered. Written for runners, not engineers.
    </p>
  </header>

  <div class="grid sm:grid-cols-2 gap-3">
    {#each PAGES as p (p.href)}
      <a href={p.href} class="block border border-line rounded p-4 hover:bg-panel transition">
        <div class="text-ink font-medium">{p.title}</div>
        <p class="text-muted text-sm mt-1">{p.blurb}</p>
      </a>
    {/each}
  </div>

  <p class="text-xs text-muted pt-4">
    shodb is a private data set and intentionally not a recommender. Numbers are
    directional, not definitive — see
    <a href="/docs/methodology" class="text-accent hover:underline">methodology</a>.
  </p>
</article>
