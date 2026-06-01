<svelte:head><title>FAQ · shodb Docs</title></svelte:head>

<article class="max-w-3xl">
  <p class="text-xs text-muted mb-2"><a href="/docs" class="hover:text-ink">← Docs</a></p>
  <h1 class="text-2xl font-semibold mb-2">FAQ</h1>
  <p class="text-muted mb-6 text-sm">Common questions, answered honestly.</p>

  <div class="space-y-5">
    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why is there no overall rating?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        Because there is no single number that captures whether a shoe is right
        for you. A great marathon racer is a bad easy-day shoe; a great
        easy-day shoe is a bad race shoe. shodb deliberately exposes the
        underlying measurements so you can apply your own weights. If you want
        a quick proxy, sort by <code>avg ER</code> (overall bounce) or
        <code>Value / Mio Rp</code> (bounce per rupiah), but treat both as
        starting points, not verdicts.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Is shoe X any good?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        shodb doesn't answer that. It tells you how shoe X compares to other
        shoes on specific measurements. Open the shoe detail page, look at the
        "similar shoes" section, and read the "owner notes" block at the
        bottom if it's populated.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why is the price missing for so many shoes?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        About 113 of 174 shoes don't have a price on record. Reasons:
        grey-import items without a clean Indonesian retail price, shoes
        gifted/lent for measurement, or simply rows the owner hasn't
        backfilled yet. Missing price means the shoe is excluded from
        price-dependent sorts and from the Value / Mio Rp ranking.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why are some brands listed twice (e.g. ON and On)?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        That's a data-quality artifact from the source spreadsheet — same
        brand, two spellings. Will be fixed in a future cleanup pass. Treat
        them as the same brand.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">What does "Forefoot flare" actually mean?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        It is the difference between the midsole forefoot width and the upper
        forefoot width, in mm. Positive numbers mean the midsole sticks out
        past the upper, giving a wider, more planted platform. See
        <a href="/docs/metrics#flare" class="text-accent">midsole vs upper vs flare</a>
        for the diagram.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why are flexStiff and torsRigid separate?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        Because they measure perpendicular directions. flexStiff is bending
        toe-to-heel (a carbon plate makes this high). torsRigid is twisting
        side-to-side (a torsion bar or full-length plate makes this high). A
        shoe can be stiff in one direction and soft in the other. See
        <a href="/docs/metrics#bend-vs-twist" class="text-accent">bend vs twist</a>.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why do o-dur% and o-stay both exist?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        Different failure modes. o-dur% tells you whether the rubber will go
        bald (quantity surviving). o-stay tells you whether the rubber will
        peel off (quality of the bond). A shoe can be fine on one and fail on
        the other. See
        <a href="/docs/metrics#durability-vs-bond" class="text-accent">durability vs bond</a>.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Can I use HER to predict marathon performance?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        No. HER is one of many factors that go into actual running economy,
        and the relationship is not linear. Use it for relative comparison
        within this dataset, not for race-time predictions.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">My favorite shoe is missing — can I add it?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        Data is collected by the owner from physical shoes in their possession.
        If you want a specific shoe added, lend it to them for a few days.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Why does the dark mode have no light mode?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        Dark is the only mode. Light mode would require a second design pass
        that hasn't been done.
      </div>
    </section>

    <section class="border-b border-line/60 pb-5">
      <h2 class="text-ink font-medium text-base">Where is the data file?</h2>
      <div class="text-muted text-sm mt-2 leading-relaxed">
        The live dataset is stored in Supabase (Postgres). A snapshot lives in
        <code>static/data/</code> in the repository as a read-only fallback for
        local development.
      </div>
    </section>
  </div>
</article>
