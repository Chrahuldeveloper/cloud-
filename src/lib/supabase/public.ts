import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";
import { env, isSupabaseConfigured } from "@/lib/env";

/**
 * Cookie-free public Supabase client for read-only catalog data
 * (`vps_plans`, `regions`, `os_images`) on marketing pages.
 *
 * Returns `null` when Supabase env vars are not configured so builds
 * and CI previews never crash.
 */
export function createPublicClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return createSupabaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}
