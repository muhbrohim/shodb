// Fake-email suffix appended to user-typed usernames.
// `esa` -> `esa@shodb.local`. Keeps the UX username-only while letting
// Supabase Auth's email/password flow do all the work.
export const EMAIL_DOMAIN = '@shodb.local';

export function usernameFromEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  return email.endsWith(EMAIL_DOMAIN)
    ? email.slice(0, -EMAIL_DOMAIN.length)
    : email;
}
