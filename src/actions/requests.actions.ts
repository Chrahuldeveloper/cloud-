"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ALL_PLANS,
  ANNUAL_DISCOUNT_MULTIPLIER,
  DATACENTER_REGIONS,
  OS_IMAGES,
  calculateCustomPrice,
} from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import { emailService } from "@/services/email.service";

export interface SubmitRequestResult {
  ok: boolean;
  error?: string;
  referenceCode?: string;
  estimatedMonthlyUsd?: number;
  mode?: "supabase" | "demo";
}

const serverRequestSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(160),
  phone: z.string().trim().max(40).optional(),
  company: z.string().trim().max(120).optional(),
  mode: z.enum(["preset", "custom"]),
  planSlug: z.string().trim().max(64).optional(),
  ramGb: z.number().int().min(2).max(64),
  vcpu: z.number().int().min(1).max(16),
  storageGb: z.number().int().min(40).max(1024),
  regionCode: z.string().trim().min(2).max(16),
  osSlug: z.string().trim().min(2).max(40),
  billingCycle: z.enum(["monthly", "annual"]),
  notes: z.string().trim().max(2000).optional(),
  // Hidden honeypot — real users leave this empty
  website: z.string().max(200).optional(),
});

export type SubmitServerRequestInput = z.infer<typeof serverRequestSchema>;

// Lightweight in-memory rate-limit guard placeholder (replace with Redis/Upstash in multi-region prod)
const recentSubmissions = new Map<string, number>();
const RATE_LIMIT_MS = 15_000;

function generateReferenceCode(): string {
  const token = randomBytes(2).toString("hex").toUpperCase();
  return `VLT-${token}`;
}

function formatStorage(gb: number): string {
  return gb >= 1024 ? "1 TB NVMe" : `${gb} GB NVMe`;
}

export async function submitServerRequestAction(
  rawInput: SubmitServerRequestInput
): Promise<SubmitRequestResult> {
  const parsed = serverRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Please review your request fields.",
    };
  }

  const input = parsed.data;

  // Honeypot spam trap — silently succeed without persisting
  if (input.website && input.website.trim().length > 0) {
    return {
      ok: true,
      referenceCode: generateReferenceCode(),
      estimatedMonthlyUsd: 0,
      mode: "demo",
    };
  }

  // Basic per-email cooldown guard
  const now = Date.now();
  const lastSeen = recentSubmissions.get(input.email);
  if (lastSeen && now - lastSeen < RATE_LIMIT_MS) {
    return {
      ok: false,
      error: "Please wait a few seconds before submitting another request.",
    };
  }
  recentSubmissions.set(input.email, now);

  const referenceCode = generateReferenceCode();
  const annual = input.billingCycle === "annual";

  // Server-side price recalculation fallback (never trust client price)
  let estimatedMonthlyUsd = calculateCustomPrice(
    input.ramGb,
    input.vcpu,
    input.storageGb,
    annual
  ).monthly;

  const fallbackRegion =
    DATACENTER_REGIONS.find((r) => r.code === input.regionCode) ??
    DATACENTER_REGIONS[0];
  const fallbackOs =
    OS_IMAGES.find((o) => o.slug === input.osSlug) ?? OS_IMAGES[0];

  let specSummary = `${input.vcpu} vCPU · ${input.ramGb} GB RAM · ${formatStorage(input.storageGb)}`;
  let regionLabel = `${fallbackRegion.city} (${fallbackRegion.code})`;
  let osName = fallbackOs.name;

  if (input.mode === "preset" && input.planSlug) {
    const fallbackPlan = ALL_PLANS.find((p) => p.slug === input.planSlug);
    if (fallbackPlan) {
      estimatedMonthlyUsd = annual
        ? Math.round(
            fallbackPlan.priceMonthlyUsd * ANNUAL_DISCOUNT_MULTIPLIER * 100
          ) / 100
        : fallbackPlan.priceMonthlyUsd;
      specSummary = `${fallbackPlan.name} (${fallbackPlan.vcpu} vCPU · ${fallbackPlan.memoryGb} GB RAM · ${formatStorage(fallbackPlan.storageGb)})`;
    }
  }

  // Graceful demo mode when `.env.local` is not configured yet
  const supabase = isSupabaseConfigured() ? createPublicClient() : null;
  if (!supabase) {
    await Promise.allSettled([
      emailService.sendCustomerRequestConfirmation({
        referenceCode,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        company: input.company || null,
        specSummary,
        regionLabel,
        osName,
        billingCycle: input.billingCycle,
        estimatedMonthlyUsd,
        notes: input.notes || null,
      }),
      emailService.sendTeamLeadAlert({
        referenceCode,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        company: input.company || null,
        specSummary,
        regionLabel,
        osName,
        billingCycle: input.billingCycle,
        estimatedMonthlyUsd,
        notes: input.notes || null,
      }),
    ]);

    return {
      ok: true,
      referenceCode,
      estimatedMonthlyUsd,
      mode: "demo",
    };
  }

  try {
    const [regionRes, osRes, planRes] = await Promise.all([
      supabase
        .from("regions")
        .select("id, code, city")
        .eq("code", input.regionCode)
        .maybeSingle(),
      supabase
        .from("os_images")
        .select("id, slug, name")
        .eq("slug", input.osSlug)
        .maybeSingle(),
      input.mode === "preset" && input.planSlug
        ? supabase
            .from("vps_plans")
            .select(
              "id, name, vcpu, ram_gb, storage_gb, price_monthly_usd, is_active"
            )
            .eq("slug", input.planSlug)
            .eq("is_active", true)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (regionRes.data) {
      regionLabel = `${regionRes.data.city} (${regionRes.data.code})`;
    }
    if (osRes.data) {
      osName = osRes.data.name;
    }

    let planId: string | null = null;
    if (planRes.data) {
      planId = planRes.data.id;
      const baseMonthly = Number(planRes.data.price_monthly_usd);
      estimatedMonthlyUsd = annual
        ? Math.round(baseMonthly * ANNUAL_DISCOUNT_MULTIPLIER * 100) / 100
        : Math.round(baseMonthly * 100) / 100;
      specSummary = `${planRes.data.name} (${planRes.data.vcpu} vCPU · ${planRes.data.ram_gb} GB RAM · ${formatStorage(planRes.data.storage_gb)})`;
    }

    const { error } = await supabase.from("server_requests").insert({
      reference_code: referenceCode,
      full_name: input.fullName,
      email: input.email,
      phone: input.phone || null,
      company: input.company || null,
      plan_id: planId,
      region_id: regionRes.data?.id ?? null,
      os_image_id: osRes.data?.id ?? null,
      custom_ram_gb: input.ramGb,
      custom_vcpu: input.vcpu,
      custom_storage_gb: input.storageGb,
      billing_cycle: input.billingCycle,
      estimated_price_usd: Math.round(estimatedMonthlyUsd * 100) / 100,
      notes: input.notes || null,
      status: "new",
    });

    if (error) {
      return {
        ok: false,
        error: "Unable to save your request right now. Please try again.",
      };
    }

    await Promise.allSettled([
      emailService.sendCustomerRequestConfirmation({
        referenceCode,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        company: input.company || null,
        specSummary,
        regionLabel,
        osName,
        billingCycle: input.billingCycle,
        estimatedMonthlyUsd,
        notes: input.notes || null,
      }),
      emailService.sendTeamLeadAlert({
        referenceCode,
        fullName: input.fullName,
        email: input.email,
        phone: input.phone || null,
        company: input.company || null,
        specSummary,
        regionLabel,
        osName,
        billingCycle: input.billingCycle,
        estimatedMonthlyUsd,
        notes: input.notes || null,
      }),
    ]);

    revalidatePath("/admin");
    revalidatePath("/admin/requests");

    return {
      ok: true,
      referenceCode,
      estimatedMonthlyUsd,
      mode: "supabase",
    };
  } catch {
    return {
      ok: false,
      error: "Unexpected error submitting request. Please try again shortly.",
    };
  }
}
