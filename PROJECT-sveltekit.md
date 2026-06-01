# Shodb

> **Shodb — the shoe database.** A personal, data-first running-shoe database
> for me and a few friends.

**Status:** spec — not yet implemented
**Owner:** muhbrohim ([github.com/muhbrohim/shodb](https://github.com/muhbrohim/shodb))
**Audience:** Personal use + a small circle of friends (unlisted URL)
**License:** MIT

---

## 1. What this is

Shodb is a small, public-but-unlisted web app that turns a curated collection
of running-shoe measurements into a fast, filterable, comparable browsing
experience. The dataset lives in Postgres; a snapshot is bundled into the
build as a read-only fallback.

It is not a review site. It is not a recommender. It presents pure measured
data and lets the viewer slice it however they want.

### Why it exists

- The underlying spreadsheet has 13 sheets and 174+ shoe entries — too dense to read directly
- Friends keep asking "which one should I get?" — easier to share a filterable URL than to re-explain a spreadsheet
- The dataset keeps growing; a static doc rots, a small app stays useful

### Non-goals

- No reviews, opinions, or affiliate links
- No comments, ratings, or social features
- No advertising, no SEO, no public discovery
- Not a recommender — every score is transparent and computed from the owner's
  explicitly-stated preferences

---

## 2. Audience & access model

| Audience | Access |
|---|---|
| Anonymous visitor | Read-only — full browse / detail / compare / insights |
| Trusted user (signed in) | Read + full CRUD (add / edit / soft-delete / restore shoes), see revision history |
| Public / search engines | Not intended; no link from public pages, `noindex,nofollow` meta tag |

Initial trusted users: `esa`, `ibrathiel`. Accounts are dashboard-provisioned
in Supabase Auth (no public sign-up).

Security model: **invite-only trusted group + RLS.** Anonymous reads are
allowed by row-level security on non-deleted rows; mutations require an
authenticated session and are gated entirely by RLS policies on the server.

---

## 3. Data source

- **Source of truth:** Supabase Postgres (`shoes`, `brands`, `foams`,
  `shoe_categories`, `shoe_revisions`)
- **Bundled fallback:** `static/data/{shoes,meta}.json` — read-only snapshot
  loaded when the public Supabase env vars are absent (keeps dev and CI
  building without secrets, and gives anonymous visitors a working site even
  during Supabase maintenance)
- **Lineage:** the initial dataset is imported from Soldex
  ([github.com/muhbrohim/soldex](https://github.com/muhbrohim/soldex)), the
  predecessor project that distilled a 13-sheet xlsx into the canonical JSON.
  Shodb adopts the same schema and field semantics.
- **Update cadence:** ad-hoc, manual; every authenticated write produces an
  immutable row in `shoe_revisions` via a security-definer trigger.

### Field dictionary

| Field | Type | Meaning |
|---|---|---|
| HER | float | Heel Energy Return (%) |
| FER | float | Forefoot Energy Return (%) |
| HSA | int | Heel Shock Absorption |
| FSA | int | Forefoot Shock Absorption |
| W | int | Weight, US M9, grams |
| Pr | int | Price in IDR (Indonesian Rupiah) |
| Heel / Fore | float | Stack heights in mm |
| Drop | float | Heel-to-toe drop in mm |
| Width / Toe | float | Last and toebox geometry |
| m-fore | float | Midfoot/forefoot width |
| o-thick / drem | float | Outsole thickness, remaining wear depth |
| o-dur% / o-stay | float | Outsole durability %, stay-on-foam score |
| TRAC | float (0–1) | Traction score |
| m-soft | float | Midsole softness |
| flexstiff / torsrigid | float | Longitudinal & torsional stiffness |
| FOAM | enum | A-TPU, A-TPU/EVA, A-TPU/TPEE, EVA, PEBA, PEBA/EVA, POE, TPE, TPEE, TPU, eTPU |
| up-foam | float | Forefoot flare (= m-fore − width) |
| myApprox | int | Owner's weight estimate |
| has-plate | bool? | Whether the shoe has a stiffening plate (tri-state: true / false / unknown) |
| has-rocker | bool? | Whether the shoe has a forefoot rocker (tri-state) |
| Type | enum | R · D · DC · C · S · M · RET |
| minus / re-BUY / conclusion | text | Owner's qualitative notes |

### Derived fields (computed in the load layer)

| Field | Formula |
|---|---|
| `avgEr` | `(HER + FER) / 2` |
| `avgSa` | `(HSA + FSA) / 2` |
| `herMinusFer` | `HER - FER` |
| `valueIdx` | `avgEr / (Pr / 1_000_000)` |
| `dailyFit` / `maxFit` / `superFit` | 0–100 profile-fit scores from `lib/preferences.ts` |

---

## 4. Architecture

```
┌────────────────────────────────────────┐
│  Browser                               │
│  Svelte 5 (runes) + Tailwind           │
└──────────────┬─────────────────────────┘
               │ HTTPS
               ▼
┌────────────────────────────────────────┐
│  Cloudflare Pages (global edge)        │
│  SvelteKit + adapter-cloudflare        │
│  - +page.server.ts load functions      │
│  - hooks.server.ts (session from       │
│    cookies via @supabase/ssr)          │
└──────────────┬─────────────────────────┘
               │ HTTPS (Supabase JS SDK + REST)
               ▼
┌────────────────────────────────────────┐
│  Supabase (Singapore region)           │
│  Postgres + Auth + RLS + Storage       │
└────────────────────────────────────────┘
```

- **Edge-rendered.** SvelteKit load functions run on Cloudflare Workers via
  `adapter-cloudflare`; pages stream to the client with hydrated data.
- **Cookie-based sessions.** `@supabase/ssr` reads/writes auth cookies on the
  server so SSR can render auth-gated UI without a flash of unauthenticated
  content.
- **Data plane and edge are decoupled.** Supabase is in Singapore for low
  latency from Indonesia; the front-end runs everywhere Cloudflare runs.
- **No vendor-specific runtime APIs.** All data goes through the standard
  Supabase JS SDK. No Cloudflare D1, KV, R2, or Workers AI.

---

## 5. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **SvelteKit 2** | file-based routing, `+page.server.ts` load functions, form actions |
| UI runtime | **Svelte 5** with runes | `$state`, `$derived`, `$effect` — no legacy stores in component code |
| Language | **TypeScript 5** | strict mode |
| Styling | **Tailwind CSS 3.4** | utility-first, dark theme baked in |
| Charts | **LayerChart** | radar (compare), scatter (HER × Price, HER × Weight Pareto), bar (avg HER by foam/brand), histogram (drop, price) |
| Data layer | **`@supabase/supabase-js` ^2** | browser client for reads + mutations |
| Auth | **`@supabase/ssr` ^0.5** | cookie-based session for SSR-aware auth |
| Compare cart | **`compare.svelte.ts`** runes module | `$state` + `localStorage` sync; max 4 items |
| Build | **Vite** (bundled with SvelteKit) | |
| Linting | **ESLint** + `eslint-plugin-svelte` | |
| Formatting | **Prettier** + `prettier-plugin-svelte` | |
| Type checking | **svelte-check** | runs in CI |
| Seed script | **tsx** + **dotenv** | runs `scripts/migrate_to_supabase.ts` |
| Hosting (FE) | **Cloudflare Pages** (free, no card) | adapter: `@sveltejs/adapter-cloudflare` |
| Hosting (DB+Auth) | **Supabase Free** | Singapore region, 500 MB DB, 50k MAU |

### Explicitly NOT used

| Tech | Why not |
|---|---|
| Cloudflare D1 / KV / R2 | Supabase covers all persistence; one backend is enough |
| Image hosting | Site has no images |
| UI component kit | Hand-rolled Tailwind is small, fast, and dependency-free |
| Analytics / error tracking | Personal site, invite-only — not warranted |
| Tests (Vitest / Playwright) | Deferred until the app stabilizes |
| Docker | Cloudflare handles the runtime; nothing to containerize |
| CMS | The database *is* the CMS |

---

## 6. Project layout

```
shodb/
├── src/
│   ├── app.html
│   ├── app.css                            ← Tailwind entry + dark theme overrides
│   ├── hooks.server.ts                    ← request-scoped supabase server client + session
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts                  ← browser client (singleton)
│   │   │   └── server.ts                  ← per-request server client factory
│   │   ├── types.ts                       ← Shoe, Meta, Filters
│   │   ├── columns.ts                     ← COLUMN_META — single source of truth
│   │   ├── bands.ts                       ← tertile thresholds + band labels
│   │   ├── preferences.ts                 ← CRITERIA + computeFit (DAILY / MAX / SUPER)
│   │   ├── derive.ts                      ← TYPE_LABEL, similar()
│   │   ├── filter.ts                      ← pure filter + sort fns
│   │   ├── format.ts                      ← formatIdr, formatGrams, formatPct, formatMm
│   │   ├── slug.ts                        ← slugify, shoeSlug
│   │   ├── mutations.ts                   ← saveShoe, softDeleteShoe, restoreShoe, createBrand, createFoam, fetchRevisions
│   │   ├── compare.svelte.ts              ← runes-based compare-cart with localStorage sync
│   │   └── components/
│   │       ├── Logo.svelte
│   │       ├── NavAuth.svelte
│   │       ├── CompareBar.svelte
│   │       ├── HeaderTip.svelte
│   │       ├── ColumnPicker.svelte
│   │       ├── BrowseTable.svelte
│   │       ├── ShoeForm.svelte
│   │       ├── RevisionsPanel.svelte
│   │       └── Skeleton.svelte
│   └── routes/
│       ├── +layout.svelte                 ← nav, footer, AuthProvider equivalent
│       ├── +layout.server.ts              ← exposes { session, user } to every route
│       ├── +page.svelte                   ← / browse
│       ├── +page.server.ts                ← load shoes + meta
│       ├── login/+page.svelte
│       ├── compare/+page.svelte
│       ├── insights/+page.svelte
│       ├── trash/
│       │   ├── +page.svelte
│       │   └── +page.server.ts            ← auth-gated list of soft-deleted rows
│       ├── shoe/
│       │   ├── new/+page.svelte
│       │   └── [id]/
│       │       ├── +page.svelte
│       │       ├── +page.server.ts
│       │       └── edit/+page.svelte
│       ├── about/+page.svelte
│       └── docs/
│           ├── +page.svelte               ← index
│           ├── faq/+page.svelte
│           ├── glossary/+page.svelte
│           ├── methodology/+page.svelte
│           ├── metrics/+page.svelte
│           ├── preferences/+page.svelte
│           └── reading-the-data/+page.svelte
├── static/
│   ├── favicon.svg
│   └── data/
│       ├── shoes.json                     ← bundled fallback snapshot
│       └── meta.json
├── supabase/
│   ├── README.md                          ← dashboard walk-through
│   └── migrations/
│       └── 0001_init.sql                  ← brands, foams, shoes, categories, revisions, RLS, triggers
├── scripts/
│   └── migrate_to_supabase.ts             ← idempotent JSON → DB importer
├── docs/
│   ├── PROJECT-sveltekit.md               ← this document
│   ├── HOSTING.md
│   └── ...
├── svelte.config.js                       ← adapter-cloudflare
├── vite.config.ts
├── tailwind.config.js · postcss.config.js
├── tsconfig.json
├── eslint.config.js · .prettierrc
├── package.json · package-lock.json
├── .env.local.example
├── .gitignore · .editorconfig
├── LICENSE                                ← MIT
└── README.md
```

---

## 7. Pages & UX

| Route | Purpose | Data | Runes used |
|---|---|---|---|
| `/` | Browse: filter sidebar + sortable table with inline band badges | `+page.server.ts` loads shoes + meta | `$state` for filters, `$derived` for filtered/sorted rows |
| `/shoe/[id]` | Detail: grouped stats, similar shoes, profile-fit scores, revisions panel | `+page.server.ts` loads one shoe + similar set | `$state` for delete-confirm; `$derived` for fits |
| `/shoe/new` | Auth-gated create form generated from `COLUMN_META` | client-only after auth check in `+page.ts` | `$state` for form, `$derived` for slug preview |
| `/shoe/[id]/edit` | Auth-gated edit form pre-populated from server load | server load + client mutations | same as `new` |
| `/compare` | Up to 4 shoes side-by-side: radar (LayerChart) + diff table | reads compare cart + shoes | `$derived` for diff matrix |
| `/insights` | Seven charts: scatter, Pareto, bars, histograms | `+page.server.ts` loads shoes | `$derived` for aggregations |
| `/trash` | Auth-gated list of soft-deleted shoes with one-click restore | `+page.server.ts` (auth-required) | `$state` for per-row busy flag |
| `/login` | Username + password form | none | `$state` for form, redirects via `goto` |
| `/about`, `/docs/*` | Static prose: field reference, methodology, FAQ, glossary, preferences | none | none |

A floating "Compare (n)" pill (CompareBar.svelte) is mounted in `+layout.svelte`
and visible site-wide once at least one shoe is ticked.

---

## 8. Auth flow

```
┌────────────────────────────────────────────────────────────┐
│  hooks.server.ts                                           │
│  - createServerClient({ cookies: { get, set, remove } })   │
│  - event.locals.supabase = client                          │
│  - event.locals.getSession = () => client.auth.getSession()│
└──────────────────────┬─────────────────────────────────────┘
                       ▼
┌────────────────────────────────────────────────────────────┐
│  +layout.server.ts                                         │
│  - const session = await event.locals.getSession()         │
│  - return { session, user: session?.user ?? null }         │
└──────────────────────┬─────────────────────────────────────┘
                       ▼
┌────────────────────────────────────────────────────────────┐
│  Components: $page.data.user                               │
│  - NavAuth.svelte shows sign-in / username / sign-out      │
│  - ShoeDetail shows Edit / Delete only when user truthy    │
└────────────────────────────────────────────────────────────┘
```

### Sign-in

`/login` submits to the browser Supabase client:

```ts
const { error } = await supabase.auth.signInWithPassword({
  email: `${username.trim().toLowerCase()}@shodb.local`,
  password,
});
if (!error) {
  await invalidateAll();    // re-run load functions with the new session
  await goto(next ?? '/');
}
```

The `@shodb.local` suffix lets Supabase Auth's email/password flow do all the
work while keeping the UX username-only. No real emails are ever sent.

### Sign-out

`supabase.auth.signOut()` followed by `invalidateAll()`. Cookies are cleared
server-side by the `hooks.server.ts` cookie writer on the next request.

### Auth-gated routes

Server load function pattern:

```ts
export const load = async ({ locals, url }) => {
  const session = await locals.getSession();
  if (!session) throw redirect(303, `/login?next=${url.pathname}`);
  return { /* protected data */ };
};
```

---

## 9. Data model & RLS

Schema lives in `supabase/migrations/0001_init.sql` (carried over verbatim
from Soldex). Key shape:

- **`brands(name pk)`** — controlled vocabulary; new entries created inline from the form
- **`foams(name pk)`** — same pattern
- **`shoes(id pk, brand fk, version, …measurements, has_plate, has_rocker, deleted_at, created_by, updated_by, created_at, updated_at)`**
- **`shoe_categories(shoe_id, category)`** — many-to-many tagging
- **`shoe_revisions(id pk, shoe_id, op, before jsonb, after jsonb, changed text[], actor uuid, at timestamptz)`** — immutable audit log
- **`shoes_full`** view — denormalized: shoe + aggregated categories array
- **`shoes_touch` trigger** — bumps `updated_at` on every update
- **`shoes_audit` trigger** — appends to `shoe_revisions` on insert/update/delete; runs `security definer` so anon users never write here directly

### RLS policies

| Table | Anon (no session) | Authenticated |
|---|---|---|
| `shoes`, `shoes_full` | `select` where `deleted_at is null` | full CRUD |
| `brands`, `foams` | `select` | `select`, `insert` |
| `shoe_categories` | `select` (joined to non-deleted shoes) | full CRUD |
| `shoe_revisions` | none | `select` only (trigger writes; nobody writes directly) |

Soft delete is the only delete: setting `deleted_at` hides the row from anon
reads while preserving history in `shoe_revisions`.

---

## 10. CRUD layer

`src/lib/mutations.ts` exports:

```ts
export async function saveShoe(input, categories, opts): Promise<void>;
export async function softDeleteShoe(id, actorId): Promise<void>;
export async function restoreShoe(id, actorId): Promise<void>;
export async function createBrand(name): Promise<string>;
export async function createFoam(name): Promise<string>;
export async function fetchRevisions(shoeId): Promise<RevisionRow[]>;
```

All functions use the browser Supabase client and rely on RLS for
authorization. `actorId` is read from `$page.data.user.id` at the call site
and stamped into `created_by` / `updated_by` columns.

After every mutation the calling component runs `await invalidateAll()` so
SvelteKit re-runs the load functions that supplied the affected data — no
manual cache key bookkeeping.

---

## 11. Deployment (Cloudflare Pages)

### Configuration

`svelte.config.js`:

```js
import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
  kit: { adapter: adapter() },
};
```

### Build & output

- Command: `npm run build`
- Output dir: `.svelte-kit/cloudflare/`
- Node version: 20 (set in Cloudflare project settings)

### Environment variables

| Var | Scope | Used by |
|---|---|---|
| `PUBLIC_SUPABASE_URL` | Production + Preview | server + browser client |
| `PUBLIC_SUPABASE_ANON_KEY` | Production + Preview | server + browser client |
| `SUPABASE_SERVICE_ROLE_KEY` | local-only (`.env.local`) | `scripts/migrate_to_supabase.ts` (never deployed) |

### Supabase configuration

- **CORS allowlist:** `https://shodb.pages.dev`, every `*-shodb.pages.dev`
  preview subdomain, and the custom domain when one is attached.
- **Redirect allowlist:** same set, for auth flows.
- **Project region:** Singapore (closest to Indonesia).

### Workflow

1. Push to `main` → Cloudflare Pages builds and deploys to production.
2. Open a PR → Pages builds a preview at `<pr-slug>-shodb.pages.dev`.
3. Schema changes go through `supabase/migrations/*.sql` and are applied via
   the Supabase dashboard SQL editor (no Supabase CLI required).

---

## 12. Library mapping

| Concern | What it uses |
|---|---|
| Routing | SvelteKit file-based routes (`src/routes/**/+page.svelte`) |
| Server data fetch | `+page.server.ts` `load` functions; re-run via `invalidateAll()` |
| Client data fetch | Direct Supabase client calls + `$derived` for reactive transforms |
| Local component state | `$state`, `$derived`, `$effect` (runes) |
| Cross-component state | Runes-flavored stores in `*.svelte.ts` modules (`compare.svelte.ts`) |
| Navigation | `<a href>` for prefetched links; `goto()` from `$app/navigation` for programmatic |
| Errors | `error(404, …)` / `error(500, …)` from `@sveltejs/kit` |
| Redirects | `redirect(303, …)` from `@sveltejs/kit` (used for `/login?next=…`) |
| Forms | Plain `<form>` + handler; no SvelteKit form actions on Pages adapter (uses client-side mutations directly to Supabase) |
| Persisted client state | `localStorage` synced inside the compare-cart runes module |
| Styling | Tailwind utility classes; component-scoped `<style>` blocks only when unavoidable |
| Icons | None for v0 (hand-rolled SVG `Logo.svelte` only) |
| Charts | LayerChart components (`<Chart>`, `<Svg>`, `<Bars>`, `<Points>`, `<Radar>`, etc.) |

---

## 13. Open risks

| Risk | Mitigation |
|---|---|
| Svelte 5 runes are stable but third-party libraries are still catching up | Stick to Svelte-core APIs in `src/lib`; isolate runes usage; keep components small so any forced refactor is bounded |
| LayerChart is pre-1.0 — API may churn | Confine chart code to `routes/insights/+page.svelte` and `routes/compare/+page.svelte`; wrap charts in thin local components so a future swap is a single-file change |
| `@supabase/ssr` is the only Supabase helper that works on Cloudflare Workers | Use it exclusively for server-side Supabase calls; never reach for Node-only Supabase utilities |
| Supabase free-tier projects pause after 7 days of inactivity | Acceptable for an invite-only site; one-click resume from the dashboard. Could add a weekly cron-ping if it becomes annoying. |
| Cloudflare Workers free tier has a 10 ms CPU limit per request, Pages Functions raise this to 30 s — load functions must stay light | All heavy aggregation lives client-side (`$derived`); server load functions only fetch and pass through |
| Anonymous users hitting a paused Supabase project see a slow first request | Bundled JSON fallback in `static/data/` keeps read paths working in degraded mode |

---

## 14. Naming & lineage

**Shodb** — *the shoe database*. Pronounced "shoe-dee-bee" or "shod-bee", whichever sticks.

Shodb is a fresh implementation of an idea first explored in
[**Soldex**](https://github.com/muhbrohim/soldex) (Sole Index), the
predecessor project built on Next.js + Vercel. Shodb inherits Soldex's
dataset, field semantics, RLS schema, and core algorithms (tertile bands,
profile-fit scoring) — but is reimagined on SvelteKit + Cloudflare Pages
to evaluate a leaner, edge-first stack.

The two projects can coexist indefinitely; Shodb is not a replacement, it's
a parallel exploration.
