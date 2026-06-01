/// <reference types="@sveltejs/kit" />
import type { SupabaseClient, Session, User } from '@supabase/supabase-js';

declare global {
  namespace App {
    interface Locals {
      supabase: SupabaseClient;
      getSession: () => Promise<Session | null>;
    }
    interface PageData {
      session: Session | null;
      user: User | null;
    }
  }
}

export {};
