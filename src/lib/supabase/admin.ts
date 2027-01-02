import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { getSupabaseAdminEnv } from "@/lib/env.server";

/**
 * STRICTLY SERVER-ONLY Supabase admin client using `SUPABASE_SECRET_KEY`.
 *
 * Bypasses Row Level Security — use ONLY in trusted server-side contexts
 * (e.g., webhooks or validated Server Actions after `requireUser()` checks).
 * NEVER expose results unfiltered or import into any Client Component.
 */
export function createAdminClient() {
  const { url, secretKey } = getSupabaseAdminEnv();

  return createSupabaseClient<Database>(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
