import { z } from "zod";

/**
 * Environment variable schema for Veltro Cloud.
 *
 * Uses safeParse so importing this module never throws when `.env.local`
 * is missing during scaffolding, builds, or local preview.
 *
 * Call `requirePublicEnv()` / `getSupabaseEnv()` when a feature explicitly
 * needs validated credentials at runtime.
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
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }

  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}
