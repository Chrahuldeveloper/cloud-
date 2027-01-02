import { z } from "zod";

/**
 * Public environment variable schema (safe for browser & SSR bundles).
 *
 * Server-only secrets (e.g. `SUPABASE_SECRET_KEY`) live strictly in
 * `src/lib/env.server.ts`, which imports `server-only` so Next.js blocks
 * any accidental client bundle import at build time.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

function normalize(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: normalize(process.env.NEXT_PUBLIC_SUPABASE_URL),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: normalize(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ),
  NEXT_PUBLIC_APP_URL: normalize(process.env.NEXT_PUBLIC_APP_URL),
});

export const env: PublicEnv = parsed.success
  ? parsed.data
  : {
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    };

export function isSupabaseConfigured(): boolean {
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function getSupabaseEnv(): {
  url: string;
  publishableKey: string;
} {
  if (
    !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    throw new Error("Supabase public environment variables are not configured.");
  }

  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}
