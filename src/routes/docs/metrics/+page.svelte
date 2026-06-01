<script lang="ts">
  import {
    ALL_COLUMNS,
    COLUMN_META,
    COLUMN_GROUP_LABEL,
    type ColumnGroup,
    type ColumnKey,
  } from '$lib/columns';

  const EXTRA: Partial<Record<ColumnKey, string>> = {
    her: 'Drop a small steel ball on the heel from a fixed height and measure how high it bounces back. HER is the bounce height as a percent of drop height. Higher numbers feel snappier on landing. Live range in this dataset: ~44–81%.',
    fer: 'Same test as HER, applied at the forefoot. Tells you how much push the shoe gives back when you roll off the front. Live range: ~46–82%.',
    hsa: "Energy that disappears into the midsole on heel impact — heat, sound, deformation. The opposite of HER. A pillowy max-cushion daily will score high HSA but may have modest HER. A firm racing flat is often the reverse. HER and HSA do not have to sum to 100 because some energy is also lost to your body, the ground, and the shoe's upper.",
    fsa: 'Forefoot equivalent of HSA. High FSA = soft, dampened push-off. Low FSA = firm and direct.',
    flexStiff: 'Hold the heel, press the forefoot toward the heel until it bends. The resistance you feel is bend stiffness — the longitudinal direction, toe-to-heel. Carbon-plated super-shoes score high here. This is NOT the same as twist rigidity below.',
    torsRigid: 'Hold the heel and forefoot in your hands and twist them in opposite directions, like wringing a towel. The resistance is torsional rigidity — the medial-to-lateral direction, side-to-side. A shoe can be very stiff longitudinally (flexStiff high) but soft torsionally (torsRigid low) and vice versa.',
    oDurPct: 'After the wear test, what percent of the original outsole rubber is still there? This is the QUANTITY of rubber surviving.',
    oStay: 'A separate question: does the rubber stay glued to the midsole, or does it peel and chunk off? This is the QUALITY of the bond.',
    trac: "Grip score on the owner's standard test surface, normalized 0–1.",
    mSoft: 'How much the midsole compresses under a fixed load. Higher = squishier underfoot. Independent of bounce.',
    mFore: 'Width of the midsole platform at the forefoot, measured in mm with calipers.',
    width: 'Width of the upper at the forefoot, in mm. Where your foot actually sits.',
    upFoam: 'mFore minus width. How far the midsole flares out past the upper, in mm. Positive numbers mean a wider, more planted platform.',
    drop: 'Heel stack minus forefoot stack, in mm. Lower-drop shoes shift more load to the calf and Achilles; higher-drop shoes shift more to the knee. Neither is universally better.',
    drem: 'Effective drop after the midsole compresses under your weight.',
    valueIdx: 'Average ER divided by price in millions of IDR. A composite shorthand for "performance per rupiah" — not a recommendation.',
    herMinusFer: 'Positive numbers mean the heel is bouncier than the forefoot. Negative numbers mean the forefoot is bouncier.',
  };

  const PAIRS = [
    { id: 'bend-vs-twist', title: 'Bend stiffness vs Twist rigidity' },
    { id: 'durability-vs-bond', title: 'Outsole durability vs Outsole bond' },
    { id: 'er-vs-sa', title: 'Energy Return vs Shock Absorption' },
    { id: 'flare', title: 'Midsole width vs Upper width vs Flare' },
  ];

  const groups = (Object.keys(COLUMN_GROUP_LABEL) as ColumnGroup[]).map((g) => ({
    group: g,
    cols: ALL_COLUMNS.filter((k) => COLUMN_META[k].group === g),
  }));
</script>

<svelte:head><title>Metrics · shodb Docs</title></svelte:head>

<article class="max-w-3xl prose prose-invert">
  <p class="text-xs text-muted"><a href="/docs" class="hover:text-ink">← Docs</a></p>
  <h1 class="text-2xl font-semibold">Metrics</h1>
  <p class="text-muted">
    Every column in the browse table, explained. Anchor links match the
    "Learn more →" links inside the column tooltips.
  </p>

  <h2 class="text-lg font-semibold mt-8">Pairs that get confused</h2>
  <p class="text-muted text-sm">Read these four first — they cover ~80% of the questions friends ask.</p>

  <div class="not-prose space-y-4 mt-2">
    <section id="bend-vs-twist" class="border border-line rounded p-4 bg-panel/40">
      <h3 class="text-base font-medium text-ink">Bend stiffness vs Twist rigidity</h3>
      <div class="text-sm text-ink/90 space-y-2 mt-2">
        <p>These two are constantly confused. They measure perpendicular directions of the same midsole.</p>
        <ul class="list-disc pl-5">
          <li><strong>Bend stiffness (flexStiff)</strong> — resistance to bending in the toe-to-heel direction. A carbon plate makes this very high.</li>
          <li><strong>Twist rigidity (torsRigid)</strong> — resistance to twisting in the side-to-side direction. A torsion bar or full-length plate adds this; foam alone usually doesn't.</li>
        </ul>
        <p>A shoe can be stiff one way and soft the other.</p>
      </div>
    </section>

    <section id="durability-vs-bond" class="border border-line rounded p-4 bg-panel/40">
      <h3 class="text-base font-medium text-ink">Outsole durability vs Outsole bond</h3>
      <div class="text-sm text-ink/90 space-y-2 mt-2">
        <p>Both relate to how long the bottom of your shoe lasts, but they fail in different ways.</p>
        <ul class="list-disc pl-5">
          <li><strong>Outsole durability % (o-dur%)</strong> — how much rubber is still there after wear. Failure mode: bald patches, exposed foam.</li>
          <li><strong>Outsole bond (o-stay)</strong> — how well the rubber stays glued to the midsole. Failure mode: rubber pads peel off in chunks while still mostly intact.</li>
        </ul>
        <p>Soft, sticky race rubber often scores low on durability but fine on bond. Look at both numbers.</p>
      </div>
    </section>

    <section id="er-vs-sa" class="border border-line rounded p-4 bg-panel/40">
      <h3 class="text-base font-medium text-ink">Energy Return vs Shock Absorption</h3>
      <div class="text-sm text-ink/90 space-y-2 mt-2">
        <p>ER and SA describe what happens to impact energy after your foot lands.</p>
        <ul class="list-disc pl-5">
          <li><strong>Energy Return (HER / FER)</strong> — energy that comes back, pushing you forward.</li>
          <li><strong>Shock Absorption (HSA / FSA)</strong> — energy that gets dampened away into the foam, never returning.</li>
        </ul>
        <p>These do not sum to 100. The remaining energy goes elsewhere — into your body, the ground, the upper, sound, heat.</p>
      </div>
    </section>

    <section id="flare" class="border border-line rounded p-4 bg-panel/40">
      <h3 class="text-base font-medium text-ink">Midsole width vs Upper width vs Flare</h3>
      <div class="text-sm text-ink/90 space-y-2 mt-2">
        <p>Three numbers describe the forefoot footprint:</p>
        <pre class="text-xs text-muted overflow-x-auto">        ┌──────────────┐         &lt;- midsole fore (mFore)
        │   ┌──────┐   │          &lt;- upper fore (width)
        │   │ foot │   │
        │   └──────┘   │
        └──────────────┘

   flare (upFoam) = mFore - width</pre>
        <p><strong>Positive flare</strong> — midsole sticks out past the upper, giving a wider, more planted platform.</p>
        <p><strong>Smaller flare</strong> — midsole hugs the upper more closely, giving a more agile, foot-shaped feel.</p>
        <p class="text-muted">Rule of thumb: DAILY → smaller flare, SUPER / MAXIMALIST / MEGABLAST → larger flare.</p>
      </div>
    </section>
  </div>

  <h2 class="text-lg font-semibold mt-10">All columns</h2>
  {#each groups as g (g.group)}
    <section class="mt-6">
      <h3 class="text-base font-medium text-ink">{COLUMN_GROUP_LABEL[g.group]}</h3>
      <div class="not-prose mt-2 space-y-3">
        {#each g.cols as k (k)}
          {@const m = COLUMN_META[k]}
          {@const extra = EXTRA[k]}
          <div id={k} class="border border-line rounded p-3 bg-bg scroll-mt-20">
            <div class="flex items-baseline justify-between gap-2 flex-wrap">
              <span class="text-ink font-medium">{m.label}</span>
              {#if m.code}
                <span class="text-[10px] uppercase tracking-wider text-muted font-mono">
                  code: {m.code}
                </span>
              {/if}
            </div>
            <p class="text-sm text-muted mt-1">{m.tip}</p>
            {#if extra}
              <p class="text-sm text-ink/90 mt-2">{extra}</p>
            {/if}
          </div>
        {/each}
      </div>
    </section>
  {/each}

  <p class="mt-10 text-xs text-muted">
    Missing something? Update <code>src/lib/columns.ts</code> (the single source
    of truth) and this page regenerates automatically.
  </p>
</article>
