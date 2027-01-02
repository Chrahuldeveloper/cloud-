import "server-only";
import { z } from "zod";
import { getSupabaseEnv } from "@/lib/env";

/**
 * STRICTLY SERVER-ONLY environment validator.
 * Importing this file in any Client Component causes a Next.js build error.
 */
const serverEnvSchema = z.object({
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
});

function normalize(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

export function getServerEnv() {
  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SECRET_KEY: normalize(process.env.SUPABASE_SECRET_KEY),
  });

  if (!parsed.success) {
    return { SUPABASE_SECRET_KEY: undefined };
  }

  return parsed.data;
}

export function isSupabaseAdminConfigured(): boolean {
  const { SUPABASE_SECRET_KEY } = getServerEnv();
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && SUPABASE_SECRET_KEY
  );
}

export function getSupabaseAdminEnv(): {
  url: string;
  secretKey: string;
} {
  const { url } = getSupabaseEnv();
  const { SUPABASE_SECRET_KEY } = getServerEnv();

  if (!SUPABASE_SECRET_KEY) {
    throw new Error("Server environment is missing SUPABASE_SECRET_KEY.");
  }

  return {
    url,
    secretKey: SUPABASE_SECRET_KEY,
  };
}
