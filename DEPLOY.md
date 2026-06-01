# Deploy

## Run locally

Two modes — pick one.

### A) Read-only against bundled JSON (no Supabase)

Fastest. No auth, no edits, just browse the 174-shoe snapshot in `static/data/`.

```pwsh
npm install
npm run dev
```

Open http://localhost:5173. `/login` won't work without Supabase env vars; everything read-only does.

### B) Full stack (Supabase wired up)

1. Create a Supabase project at https://supabase.com/dashboard.
2. SQL Editor → paste & run `supabase/migrations/0001_init.sql`.
3. Authentication → Users → **Add user** → email `esa@shodb.local`, password `esa`, **Auto Confirm** ON.
4. Settings → API → copy `Project URL`, `anon public`, and `service_role` keys.
5. Create `.env` in repo root:

   ```
   PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=<anon>
   SUPABASE_URL=https://<ref>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service_role>
   ```

6. Seed the database (one-time):

   ```pwsh
   npm run migrate
   ```

7. Start the dev server:

   ```pwsh
   npm run dev
   ```

   Log in at `/login` with `esa` / `esa`.

> The client appends `@shodb.local` to the username, so users only ever type `esa`.

## Deploy to Cloudflare Pages

1. https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → pick `muhbrohim/shodb`.
2. Build settings:
   - Framework preset: **SvelteKit**
   - Build command: `npm run build`
   - Build output: `.svelte-kit/cloudflare`
3. Environment variables (Production + Preview):
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
4. Save & deploy. Subsequent pushes to `main` auto-deploy.
5. Visit the assigned `*.pages.dev` URL → `/login` → `esa` / `esa`.

## Add more users

Supabase dashboard → Authentication → Users → Add user → email `<name>@shodb.local`, set password, Auto Confirm ON. No public signup endpoint exists.

## Reset / re-seed data

Re-running `npm run migrate` upserts shoes by `id`; safe to repeat. To wipe entirely, drop and re-run `0001_init.sql` in the SQL Editor.
