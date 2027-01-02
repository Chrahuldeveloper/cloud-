import { connection } from "next/server";
import { getCurrentProfile, getVerifiedUser } from "@/lib/dal";
import { NavbarAuthMenu } from "./navbar-auth-menu";

/**
 * Dynamically streams the navbar auth state inside `<Suspense>` so marketing
 * pages remain cached and non-blocking in Next.js 16 (`cacheComponents`).
 *
 * `await connection()` opts this boundary into request-time rendering before
 * Supabase's `getClaims()` JWT check evaluates `Date.now()`.
 */
export async function NavbarAuth() {
  await connection();

  const user = await getVerifiedUser();
  if (!user) {
    return <NavbarAuthMenu state={{ kind: "guest" }} />;
  }

  const profile = await getCurrentProfile();
  const displayName =
    profile?.full_name?.trim() ||
    user.email?.split("@")[0] ||
    "Account";

  if (profile?.role === "admin") {
    return <NavbarAuthMenu state={{ kind: "admin", label: displayName }} />;
  }

  return <NavbarAuthMenu state={{ kind: "user", label: displayName }} />;
}
