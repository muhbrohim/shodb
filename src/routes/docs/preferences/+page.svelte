<script lang="ts">
  import { CRITERIA, PROFILE_LABEL, type ProfileKey } from '$lib/preferences';

  const PROFILES: ProfileKey[] = ['daily', 'max', 'super'];
  const PROFILE_DESC: Record<ProfileKey, string> = {
    daily: 'Everyday training shoe: flexible, firm, light, durable, smaller forefoot flare, cheap. Rocker and plate are not required.',
    max: 'Maximum-cushion daily / long-run shoe: rigid (stable for tall stack), firm foam, heavier OK, durable, larger flare, cheap. Rocker and plate are not required.',
    super: "Race/super-shoe: rigid plate underfoot, soft bouncy foam, light, durable, larger flare, rocker required, carbon plate accepted. Plate and rocker are now scored when known; shoes with unknown values just don't earn those points (lower coverage %).",
  };

  function dirWord(dir: 1 | -1 | boolean | null): string {
    if (dir === 1) return 'higher';
    if (dir === -1) return 'lower';
    if (dir === true) return 'yes';
    if (dir === false) return 'no';
    return '—';
  }
</script>

<svelte:head><title>Profile fit · shodb Docs</title></svelte:head>

<article class="max-w-4xl prose prose-invert">
  <p class="text-xs text-muted"><a href="/docs" class="hover:text-ink">← Docs</a></p>
  <h1 class="text-2xl font-semibold">Profile fit (owner's preferences)</h1>
  <p class="text-muted">
    Three usage profiles — DAILY, MAX, SUPER — each with the owner's stated
    preferred direction on every measurable criterion. Every shoe gets a 0–100
    score per profile, computed transparently from these rules. shodb still
    isn't a recommender: this is just
    <em>the owner's own taste, made explicit and applied uniformly</em>.
    Your taste is probably different.
  </p>

  <h2 class="text-lg font-semibold mt-8">The profiles</h2>
  <div class="not-prose grid sm:grid-cols-3 gap-3 mt-2">
    {#each PROFILES as p (p)}
      <div class="border border-line rounded p-3 bg-panel/40">
        <div class="text-ink font-medium">{PROFILE_LABEL[p]}</div>
        <p class="text-sm text-muted mt-1">{PROFILE_DESC[p]}</p>
      </div>
    {/each}
  </div>

  <h2 class="text-lg font-semibold mt-10">The criteria matrix</h2>
  <p class="text-sm text-muted">
    Direction per profile: <em>higher</em> = bigger value scores better;
    <em>lower</em> = smaller value scores better.
  </p>
  <div class="overflow-x-auto not-prose">
    <table class="w-full text-sm border border-line">
      <thead class="bg-panel text-muted text-xs">
        <tr>
          <th class="text-left p-2 border-b border-line">Criterion</th>
          <th class="text-left p-2 border-b border-line">Field</th>
          <th class="text-center p-2 border-b border-line">DAILY</th>
          <th class="text-center p-2 border-b border-line">MAX</th>
          <th class="text-center p-2 border-b border-line">SUPER</th>
        </tr>
      </thead>
      <tbody>
        {#each CRITERIA as c (c.field)}
          <tr class="border-b border-line/60">
            <td class="p-2 text-ink">{c.label}</td>
            <td class="p-2 font-mono text-xs text-muted">
              <a href={`/docs/metrics#${c.field as string}`} class="hover:text-accent">
                {c.field as string}
              </a>
            </td>
            <td class="p-2 text-center">{dirWord(c.daily)}</td>
            <td class="p-2 text-center">{dirWord(c.max)}</td>
            <td class="p-2 text-center">{dirWord(c.super)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <h2 class="text-lg font-semibold mt-10">How the score is computed</h2>
  <ol>
    <li>For every criterion, the population mean and standard deviation are computed across all 174 shoes.</li>
    <li>Each shoe's value is converted to a z-score (how many standard deviations from the mean).</li>
    <li>The z-score is multiplied by the profile's direction (+1 for higher-is-better, −1 for lower-is-better), then clipped to ±2 to prevent outliers from dominating.</li>
    <li>The result is rescaled to 0–1 (where 1 = strongly aligned with the preference, 0 = strongly against).</li>
    <li>The final score is the mean of all available per-criterion scores, multiplied by 100.</li>
  </ol>
  <p>
    Missing measurements are skipped — they don't penalize the shoe, they just
    shrink the sample. The detail card shows <em>coverage %</em> so you know
    how complete the data was.
  </p>

  <h2 class="text-lg font-semibold mt-10">Caveats</h2>
  <ul>
    <li><strong>Rocker and plate are not measured.</strong> They are required pre-requisites in the SUPER profile and unacceptable in DAILY/MAX. Until those fields exist in the dataset, the SUPER score is best read as an <em>upper bound</em>.</li>
    <li><strong>Equal weighting.</strong> Every criterion is weighted equally inside a profile. That is a simplification.</li>
    <li><strong>Population-relative.</strong> A score of 100 doesn't mean "perfect shoe"; it means "maximally aligned with the profile within this dataset."</li>
    <li><strong>It is one person's taste.</strong> If you disagree with any direction in the matrix, the score is wrong for you. Use the raw columns instead.</li>
  </ul>

  <p class="mt-8 text-xs text-muted">Source of truth: <code>src/lib/preferences.ts</code>.</p>
</article>
