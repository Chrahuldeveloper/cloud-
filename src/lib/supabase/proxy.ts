import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";
import { env, isSupabaseConfigured } from "@/lib/env";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { createAdminClient } from "@/lib/supabase/admin";

function copyCookies(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
  return target;
}

/**
 * Centralized Supabase session refresh & strict admin routing invoked by `src/proxy.ts`.
 *
 * - Refreshes auth cookies using `supabase.auth.getClaims()` (`claims.sub`).
 * - Looks up `profiles.role` using the server-only secret key client when configured
 *   so RLS can never silently return `null`.
 * - Admins (`role === 'admin'`) only ever see `/admin/**` while logged in: any visit
 *   to public, marketing, auth, or user routes redirects straight to `/admin`.
 * - Unauthenticated visits to `/admin/**` or `/dashboard/**` redirect to `/login`.
 * - API routes, static assets, and `/admin/**` are excluded from the admin redirect
 *   to prevent redirect loops.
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

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  const isAuthenticated = Boolean(userId);
  const { pathname } = request.nextUrl;

  // Never intercept API routes (e.g., /api/auth/callback, /api/health)
  if (pathname.startsWith("/api/")) {
    return supabaseResponse;
  }

  // Unauthenticated access to protected routes -> /login
  if (
    (pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) &&
    !isAuthenticated
  ) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("next", pathname);
    return copyCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  if (!isAuthenticated || !userId) {
    return supabaseResponse;
  }

  // Authoritative role lookup via server-only secret key client (bypasses RLS)
  let role: "user" | "admin" = "user";
  try {
    const roleClient = isSupabaseAdminConfigured()
      ? createAdminClient()
      : supabase;
    const { data: profile, error } = await roleClient
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (!error && profile?.role === "admin") {
      role = "admin";
    }
  } catch {
    role = "user";
  }

  // Strict admin isolation: logged-in admins only ever see `/admin/**`
  if (role === "admin") {
    if (!pathname.startsWith("/admin")) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin";
      redirectUrl.search = "";
      return copyCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
    }
    return supabaseResponse;
  }

  // Non-admin visiting /admin -> send back to /
  if (pathname.startsWith("/admin")) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/";
    redirectUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  // Normal logged-in user visiting /login or /signup -> send to /
  if (pathname === "/login" || pathname === "/signup") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/";
    redirectUrl.search = "";
    return copyCookies(supabaseResponse, NextResponse.redirect(redirectUrl));
  }

  return supabaseResponse;
}
