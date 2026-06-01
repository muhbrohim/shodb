<script lang="ts">
  import { goto, invalidateAll } from '$app/navigation';
  import { page } from '$app/stores';
  import { supabase, hasSupabase } from '$lib/supabase/client';
  import { EMAIL_DOMAIN } from '$lib/auth';

  const user = $derived($page.data.user);
  const next = $derived($page.url.searchParams.get('next') || '/');
  const username = $derived(
    user?.email?.endsWith(EMAIL_DOMAIN)
      ? user.email.slice(0, -EMAIL_DOMAIN.length)
      : user?.email ?? null,
  );

  let u = $state('');
  let p = $state('');
  let busy = $state(false);
  let err = $state<string | null>(null);

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!supabase) return;
    busy = true;
    err = null;
    const email = `${u.trim().toLowerCase()}${EMAIL_DOMAIN}`;
    const { error } = await supabase.auth.signInWithPassword({ email, password: p });
    busy = false;
    if (error) {
      err = error.message;
      return;
    }
    await invalidateAll();
    await goto(next);
  }
</script>

{#if user}
  <div class="max-w-sm">
    <p class="text-ink">Signed in as <strong>{username}</strong>.</p>
    <p class="text-muted text-sm mt-2">
      Use the nav bar to sign out, or go to
      <a href="/" class="text-accent">browse</a>.
    </p>
  </div>
{:else}
  <div class="max-w-sm space-y-4">
    <h1 class="text-xl font-semibold">Sign in</h1>
    <p class="text-xs text-muted">Invite-only. Ask the owner for a username.</p>
    {#if !hasSupabase}
      <p class="text-xs text-amber-300 border border-amber-700/60 rounded p-2">
        Auth backend not configured (PUBLIC_SUPABASE_URL missing).
      </p>
    {/if}
    <form onsubmit={onSubmit} class="space-y-3">
      <div>
        <label class="block text-xs uppercase tracking-wider text-muted mb-1" for="u">Username</label>
        <input
          id="u"
          bind:value={u}
          autocomplete="username"
          spellcheck="false"
          class="w-full bg-panel border border-line rounded px-3 py-2 outline-none focus:border-accent"
          placeholder="e.g. esa"
          required
        />
      </div>
      <div>
        <label class="block text-xs uppercase tracking-wider text-muted mb-1" for="p">Password</label>
        <input
          id="p"
          type="password"
          bind:value={p}
          autocomplete="current-password"
          class="w-full bg-panel border border-line rounded px-3 py-2 outline-none focus:border-accent"
          required
        />
      </div>
      {#if err}
        <p class="text-xs text-rose-400 border border-rose-900/60 rounded p-2">{err}</p>
      {/if}
      <button
        type="submit"
        disabled={busy || !hasSupabase}
        class="w-full bg-accent text-bg rounded px-3 py-2 font-medium disabled:opacity-50"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  </div>
{/if}
