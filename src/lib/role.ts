import "server-only";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "user" | "admin";

/**
 * Authoritative server-only role lookup for an ALREADY-VERIFIED user ID
 * (obtained strictly from `supabase.auth.getClaims()` -> `claims.sub`).
 *
 * Uses `SUPABASE_SECRET_KEY` (via `createAdminClient()`) when configured so
 * RLS policies on `public.profiles` can never silently return `null` for an admin.
 */
export async function getUserRoleById(userId: string): Promise<UserRole> {
  if (isSupabaseAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (!error && data?.role === "admin") {
        return "admin";
      }
      if (!error && data?.role === "user") {
        return "user";
      }
    } catch {
      // Fall through to SSR client lookup below
    }
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (!error && data?.role === "admin") {
      return "admin";
    }
  } catch {
    // Default safely to least-privilege "user"
  }

  return "user";
}
