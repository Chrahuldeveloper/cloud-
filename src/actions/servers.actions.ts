"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { calculateCustomPrice } from "@/lib/constants";
import { getVerifiedUser } from "@/lib/dal";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { createAdminClient } from "@/lib/supabase/admin";

export interface DeployServerResult {
  ok: boolean;
  error?: string;
  requiresAuth?: boolean;
  instanceId?: string;
  monthlyPriceUsd?: number;
  hostname?: string;
}

const deployServerSchema = z.object({
  mode: z.enum(["preset", "custom"]),
  hostname: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Hostname must be at least 3 characters.")
    .max(63, "Hostname must be 63 characters or fewer.")
    .regex(
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
      "Use lowercase letters, numbers, and hyphens only."
    ),
  regionCode: z.string().trim().min(2).max(16),
  osSlug: z.string().trim().min(2).max(40),
  planSlug: z.string().trim().min(2).max(40).optional(),
  ramGb: z.number().int().min(2).max(64).optional(),
  vcpu: z.number().int().min(1).max(16).optional(),
  storageGb: z.number().int().min(40).max(1024).optional(),
  annual: z.boolean().default(false),
});

export type DeployServerInput = z.infer<typeof deployServerSchema>;

/**
 * Provision a new VPS instance row + initial pending invoice.
 *
 * Security guarantees:
 * - Authenticates user via `getVerifiedUser()` (`supabase.auth.getClaims()`).
 * - Validates all input strictly with Zod.
 * - Recomputes price strictly on the server from DB plan rows or server rates.
 * - Inserts via server-only `createAdminClient()` because direct client INSERTs
 *   on `vps_instances` and `invoices` are blocked by RLS.
 */
export async function deployServerAction(
  rawInput: DeployServerInput
): Promise<DeployServerResult> {
  const user = await getVerifiedUser();
  if (!user) {
    return {
      ok: false,
      requiresAuth: true,
      error: "Please log in to deploy a server.",
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      error:
        "Server provisioning is not configured yet. Set SUPABASE_SECRET_KEY in your server environment.",
    };
  }

  const parsed = deployServerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Invalid server configuration.",
    };
  }

  const input = parsed.data;

  try {
    const admin = createAdminClient();

    const [regionRes, osRes] = await Promise.all([
      admin
        .from("regions")
        .select("id, code, status")
        .eq("code", input.regionCode)
        .maybeSingle(),
      admin
        .from("os_images")
        .select("id, slug, is_active")
        .eq("slug", input.osSlug)
        .maybeSingle(),
    ]);

    if (regionRes.error || !regionRes.data || regionRes.data.status !== "live") {
      return {
        ok: false,
        error: "Selected datacenter region is currently unavailable.",
      };
    }

    if (osRes.error || !osRes.data || !osRes.data.is_active) {
      return {
        ok: false,
        error: "Selected operating system image is unavailable.",
      };
    }

    let planId: string | null = null;
    let customRamGb: number | null = null;
    let customVcpu: number | null = null;
    let customStorageGb: number | null = null;
    let serverMonthlyPriceUsd = 0;

    if (input.mode === "preset") {
      if (!input.planSlug) {
        return { ok: false, error: "Please select a VPS plan." };
      }

      const planRes = await admin
        .from("vps_plans")
        .select("id, price_monthly_usd, is_active")
        .eq("slug", input.planSlug)
        .maybeSingle();

      if (planRes.error || !planRes.data || !planRes.data.is_active) {
        return { ok: false, error: "Selected VPS plan was not found." };
      }

      planId = planRes.data.id;
      const baseMonthly = Number(planRes.data.price_monthly_usd);
      serverMonthlyPriceUsd = input.annual
        ? Math.round(baseMonthly * 0.8 * 100) / 100
        : Math.round(baseMonthly * 100) / 100;
    } else {
      if (
        input.ramGb === undefined ||
        input.vcpu === undefined ||
        input.storageGb === undefined
      ) {
        return {
          ok: false,
          error: "Specify RAM, vCPU, and NVMe storage for custom servers.",
        };
      }

      customRamGb = input.ramGb;
      customVcpu = input.vcpu;
      customStorageGb = input.storageGb;

      // Always recompute strictly on the server — never trust client prices.
      const computed = calculateCustomPrice(
        customRamGb,
        customVcpu,
        customStorageGb,
        input.annual
      );
      serverMonthlyPriceUsd = Math.round(computed.monthly * 100) / 100;
    }

    const fullHostname = `${input.hostname}.${regionRes.data.code}.veltro.cloud`;

    const instanceInsert = await admin
      .from("vps_instances")
      .insert({
        user_id: user.userId,
        plan_id: planId,
        region_id: regionRes.data.id,
        os_image_id: osRes.data.id,
        hostname: fullHostname,
        custom_ram_gb: customRamGb,
        custom_vcpu: customVcpu,
        custom_storage_gb: customStorageGb,
        monthly_price_usd: serverMonthlyPriceUsd,
        status: "provisioning",
      })
      .select("id")
      .single();

    if (instanceInsert.error || !instanceInsert.data) {
      return {
        ok: false,
        error: "Could not queue your server deployment. Please try again.",
      };
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + (input.annual ? 12 : 1));
    const invoiceAmount = input.annual
      ? Math.round(serverMonthlyPriceUsd * 12 * 100) / 100
      : serverMonthlyPriceUsd;

    await admin.from("invoices").insert({
      user_id: user.userId,
      instance_id: instanceInsert.data.id,
      amount_usd: invoiceAmount,
      status: "pending",
      billing_period_start: now.toISOString(),
      billing_period_end: periodEnd.toISOString(),
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/servers");
    revalidatePath("/dashboard/billing");

    return {
      ok: true,
      instanceId: instanceInsert.data.id,
      hostname: fullHostname,
      monthlyPriceUsd: serverMonthlyPriceUsd,
    };
  } catch {
    return {
      ok: false,
      error: "Unexpected error while provisioning. Please try again later.",
    };
  }
}
