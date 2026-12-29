import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { env, isSupabaseConfigured } from "@/lib/env";

/**
 * Supabase session refresh helper placeholder for Next.js `src/proxy.ts`.
 *
 * Safely passes requests through when Supabase environment variables are not
 * configured yet so the app never crashes without `.env.local`.
 *
 * When enabling auth protection:
 * 1. Create `src/proxy.ts` exporting `proxy(request)` calling `updateSession`.
 * 2. Uncomment route protection checks for `/dashboard` as needed.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  if (!isSupabaseConfigured()) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL!,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Validates and refreshes the session claims using the publishable key.
  await supabase.auth.getClaims();

  return supabaseResponse;
}
