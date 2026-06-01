<script lang="ts">
  import {
    ALL_COLUMNS,
    COLUMN_META,
    COLUMN_GROUP_LABEL,
    type ColumnGroup,
  } from '$lib/columns';

  let { data } = $props();
  const meta = data.meta;
  const groups = (Object.keys(COLUMN_GROUP_LABEL) as ColumnGroup[]).map((g) => ({
    group: g,
    rows: ALL_COLUMNS.filter((k) => COLUMN_META[k].group === g),
  }));
</script>

<article class="prose prose-invert max-w-3xl">
  <h1 class="text-2xl font-semibold">About shodb</h1>
  <p class="text-muted">
    shodb (Sole Database) is a private, data-first browsing layer over a
    personal spreadsheet of running-shoe measurements. It is not a review
    site, not a recommender, and intentionally has no opinions.
  </p>
  <p class="text-xs text-muted">
    Data generated on <code>{meta.generatedAt}</code> · {meta.shoeCount} shoes ·
    {meta.brands.length} brands
  </p>

  <p>
    For the long version see the <a href="/docs" class="text-accent">Docs</a> —
    specifically <a href="/docs/methodology" class="text-accent">methodology</a>,
    <a href="/docs/metrics" class="text-accent">metrics</a>, and the
    <a href="/docs/faq" class="text-accent">FAQ</a>.
  </p>

  <h2 class="text-lg font-semibold mt-8">Field legend</h2>
  <p class="text-muted text-sm">
    Every column in the browse table, grouped. Click a row to read the full explanation.
  </p>

  <div class="not-prose space-y-5">
    {#each groups as g (g.group)}
      <section>
        <h3 class="text-sm uppercase tracking-wider text-muted mb-2">
          {COLUMN_GROUP_LABEL[g.group]}
        </h3>
        <div class="overflow-x-auto">
          <table class="w-full text-sm border border-line">
            <thead class="bg-panel text-muted text-xs">
              <tr>
                <th class="text-left p-2 border-b border-line w-44">Field</th>
                <th class="text-left p-2 border-b border-line w-24">Code</th>
                <th class="text-left p-2 border-b border-line">Meaning</th>
              </tr>
            </thead>
            <tbody>
              {#each g.rows as k (k)}
                {@const m = COLUMN_META[k]}
                <tr class="border-b border-line/60">
                  <td class="p-2 text-ink">
                    <a href={`/docs/metrics#${k}`} class="hover:text-accent">{m.label}</a>
                  </td>
                  <td class="p-2 font-mono text-xs text-muted">{m.code ?? '—'}</td>
                  <td class="p-2 text-ink/90 text-sm">{m.tip}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </section>
    {/each}
  </div>

  <h2 class="text-lg font-semibold mt-10">Easily-confused pairs</h2>
  <ul class="text-sm">
    <li><a href="/docs/metrics#bend-vs-twist" class="text-accent">Bend stiffness vs Twist rigidity</a> — longitudinal vs torsional.</li>
    <li><a href="/docs/metrics#durability-vs-bond" class="text-accent">Outsole durability vs bond</a> — quantity of rubber vs quality of glue.</li>
    <li><a href="/docs/metrics#er-vs-sa" class="text-accent">Energy return vs shock absorption</a> — what comes back vs what is dampened away.</li>
    <li><a href="/docs/metrics#flare" class="text-accent">Midsole vs upper vs flare</a> — the three forefoot-width numbers.</li>
  </ul>

  <h2 class="text-lg font-semibold mt-8">Disclaimer</h2>
  <p class="text-muted">
    Measurements are personal and the methodology is informal. Use as
    directional, not absolute. Prices are in IDR and reflect the owner's
    local-market reference at time of entry.
  </p>

  <p class="mt-8"><a href="/" class="text-accent hover:underline">← Back to browse</a></p>
</article>
