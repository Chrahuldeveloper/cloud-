import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";
import { getSupabaseEnv } from "@/lib/env";

/**
 * Create a Supabase client for use in Server Components, Server Actions,
 * and Route Handlers using Next.js cookie-based SSR authentication.
 *
 * Throws a clear error if NEXT_PUBLIC_SUPABASE_URL or
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not yet configured in `.env.local`.
 */
export async function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
          // Session cookie refreshes are handled by `updateSession` in proxy.ts.
        }
      },
    },
  });
}
