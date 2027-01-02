import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getUserRoleById } from "@/lib/role";
import { createClient } from "@/lib/supabase/server";

function sanitizeRedirectPath(nextParam: string | null): string | null {
  if (!nextParam || !nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return null;
  }
  return nextParam;
}

/**
 * GET /api/auth/callback
 * Handles Supabase PKCE OAuth and email confirmation code exchange,
 * redirecting admins to `/admin` and normal users to `/`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const safeNext = sanitizeRedirectPath(searchParams.get("next"));

  if (!isSupabaseConfigured() || !code) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      return NextResponse.redirect(
        `${origin}/login?error=auth_callback_failed`
      );
    }

    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    const role = userId ? await getUserRoleById(userId) : "user";

    const destination =
      role === "admin"
        ? "/admin"
        : safeNext && !safeNext.startsWith("/admin")
          ? safeNext
          : "/";

    return NextResponse.redirect(`${origin}${destination}`);
  } catch {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }
}
