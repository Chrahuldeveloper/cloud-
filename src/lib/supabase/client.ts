import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database.types";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Create a Supabase client for use in Client Components ("use client").
 *
 * Throws a clear error if NEXT_PUBLIC_SUPABASE_URL or
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not yet configured in `.env.local`.
 */
export function createClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createBrowserClient<Database>(url, publishableKey);
}
