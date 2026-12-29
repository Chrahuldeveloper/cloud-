import { NextResponse } from "next/server";

/**
 * GET /api/auth/callback
 * Placeholder Route Handler for Supabase OAuth / magic-link code exchange.
 *
 * Future implementation will read `?code=...` from the request URL, call
 * `supabase.auth.exchangeCodeForSession(code)` via `@/lib/supabase/server`,
 * and redirect the user to `/dashboard`.
 */
export async function GET() {
  return NextResponse.json(
    {
      error: "Not Implemented",
      message: "Supabase auth callback handler is not implemented yet.",
    },
    { status: 501 }
  );
}
