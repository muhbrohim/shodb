<script lang="ts">
  import { page } from '$app/stores';
  import { goto, invalidateAll } from '$app/navigation';
  import { supabase, hasSupabase } from '$lib/supabase/client';
  import { EMAIL_DOMAIN } from '$lib/auth';

  const user = $derived($page.data.user);
  const username = $derived(
    user?.email?.endsWith(EMAIL_DOMAIN)
      ? user.email.slice(0, -EMAIL_DOMAIN.length)
      : user?.email ?? null,
  );

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    await invalidateAll();
    await goto('/');
  }
</script>

{#if !hasSupabase}
  <span class="text-xs text-muted">auth off</span>
{:else if !user}
  <a href="/login" class="text-muted hover:text-ink">Sign in</a>
{:else}
  <span class="flex items-center gap-2">
    <a href="/trash" class="text-muted hover:text-ink">trash</a>
    <span class="text-muted">·</span>
    <span class="text-ink">{username}</span>
    <span class="text-muted">·</span>
    <button type="button" onclick={signOut} class="text-muted hover:text-ink">
      sign out
    </button>
  </span>
{/if}
