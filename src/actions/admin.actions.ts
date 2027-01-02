"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { getVerifiedAdmin } from "@/lib/dal";
import { createClient } from "@/lib/supabase/server";

export interface AdminActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

const requestUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "contacted", "quoted", "provisioned", "closed"]),
  internalNotes: z.string().trim().max(2000).optional(),
});

const planUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, or hyphens."),
  category: z.enum(["shared", "dedicated"]),
  cpuModel: z.string().trim().min(2).max(80).default("AMD EPYC 9354P"),
  vcpu: z.coerce.number().int().min(1).max(64),
  ramGb: z.coerce.number().int().min(1).max(512),
  storageGb: z.coerce.number().int().min(10).max(10000),
  bandwidthTb: z.coerce.number().int().min(1).max(500),
  portSpeedGbps: z.coerce.number().int().min(1).max(100).default(10),
  priceMonthlyUsd: z.coerce.number().min(1).max(10000),
  priceHourlyUsd: z.coerce.number().min(0.001).max(100).optional(),
  description: z.string().trim().max(300).default(""),
  badge: z.string().trim().max(40).optional(),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

const regionUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(12)
    .regex(/^[a-z0-9]+$/, "Region code must be alphanumeric (e.g. bom, sgp)."),
  name: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  group: z.enum(["asia", "europe", "north-america"]),
  tier: z.enum(["Tier III", "Tier IV"]),
  status: z.enum(["live", "coming_soon"]),
  latencyMs: z.coerce.number().int().min(1).max(500),
  uptimeSla: z.string().trim().max(20).default("99.99%"),
  networkSpeed: z.string().trim().max(30).default("40 Gbps"),
  facilities: z.string().trim().max(120).default(""),
});

function revalidateCatalog() {
  updateTag("catalog");
  revalidatePath("/");
  revalidatePath("/pricing");
  revalidatePath("/locations");
  revalidatePath("/request");
  revalidatePath("/admin");
  revalidatePath("/admin/plans");
  revalidatePath("/admin/regions");
}

export async function updateServerRequestAction(
  input: z.infer<typeof requestUpdateSchema>
): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return { ok: false, error: "Admin authorization required." };
  }

  const parsed = requestUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid request update.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("server_requests")
      .update({
        status: parsed.data.status,
        internal_notes: parsed.data.internalNotes || null,
      })
      .eq("id", parsed.data.id);

    if (error) {
      return { ok: false, error: "Could not update request status." };
    }

    revalidatePath("/admin");
    revalidatePath("/admin/requests");
    return { ok: true, message: "Request updated." };
  } catch {
    return { ok: false, error: "Unexpected error updating request." };
  }
}

export async function upsertPlanAction(
  rawInput: z.infer<typeof planUpsertSchema>
): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return { ok: false, error: "Admin authorization required." };
  }

  const parsed = planUpsertSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check plan fields.",
    };
  }

  const d = parsed.data;
  const computedHourly =
    d.priceHourlyUsd ?? Math.round((d.priceMonthlyUsd / 730) * 10000) / 10000;

  try {
    const supabase = await createClient();

    if (d.id) {
      const { error } = await supabase
        .from("vps_plans")
        .update({
          name: d.name,
          slug: d.slug,
          category: d.category,
          cpu_model: d.cpuModel,
          vcpu: d.vcpu,
          ram_gb: d.ramGb,
          storage_gb: d.storageGb,
          bandwidth_tb: d.bandwidthTb,
          port_speed_gbps: d.portSpeedGbps,
          price_monthly_usd: d.priceMonthlyUsd,
          price_hourly_usd: computedHourly,
          description: d.description,
          badge: d.badge || null,
          is_popular: d.isPopular,
          is_active: d.isActive,
          sort_order: d.sortOrder,
        })
        .eq("id", d.id);

      if (error) {
        return { ok: false, error: "Could not update VPS plan." };
      }

      revalidateCatalog();
      return { ok: true, message: `${d.name} updated.` };
    }

    const { error } = await supabase.from("vps_plans").insert({
      name: d.name,
      slug: d.slug,
      category: d.category,
      cpu_model: d.cpuModel,
      vcpu: d.vcpu,
      ram_gb: d.ramGb,
      storage_gb: d.storageGb,
      bandwidth_tb: d.bandwidthTb,
      port_speed_gbps: d.portSpeedGbps,
      price_monthly_usd: d.priceMonthlyUsd,
      price_hourly_usd: computedHourly,
      description: d.description,
      features: [
        "Full root & SSH access",
        "1x Dedicated IPv4 + /64 IPv6",
        "Always-on DDoS mitigation",
        "Gen4 NVMe RAID-10 storage",
      ],
      badge: d.badge || null,
      is_popular: d.isPopular,
      is_active: d.isActive,
      sort_order: d.sortOrder,
    });

    if (error) {
      return {
        ok: false,
        error: "Could not create plan. Ensure the slug is unique.",
      };
    }

    revalidateCatalog();
    return { ok: true, message: `${d.name} created.` };
  } catch {
    return { ok: false, error: "Unexpected error saving plan." };
  }
}

export async function togglePlanActiveAction(
  id: string,
  isActive: boolean
): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) return { ok: false, error: "Admin authorization required." };

  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Invalid plan ID." };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("vps_plans")
      .update({ is_active: isActive })
      .eq("id", parsedId.data);

    if (error) return { ok: false, error: "Could not toggle plan visibility." };

    revalidateCatalog();
    return {
      ok: true,
      message: isActive ? "Plan is now live." : "Plan hidden from public site.",
    };
  } catch {
    return { ok: false, error: "Unexpected error updating plan." };
  }
}

export async function deletePlanAction(id: string): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) return { ok: false, error: "Admin authorization required." };

  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Invalid plan ID." };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("vps_plans")
      .delete()
      .eq("id", parsedId.data);

    if (error) return { ok: false, error: "Could not delete plan." };

    revalidateCatalog();
    return { ok: true, message: "Plan deleted." };
  } catch {
    return { ok: false, error: "Unexpected error deleting plan." };
  }
}

export async function upsertRegionAction(
  rawInput: z.infer<typeof regionUpsertSchema>
): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) return { ok: false, error: "Admin authorization required." };

  const parsed = regionUpsertSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check region fields.",
    };
  }

  const d = parsed.data;

  try {
    const supabase = await createClient();

    if (d.id) {
      const { error } = await supabase
        .from("regions")
        .update({
          code: d.code,
          name: d.name,
          country: d.country,
          city: d.city,
          region_group: d.group,
          tier: d.tier,
          status: d.status,
          latency_ms: d.latencyMs,
          uptime_sla: d.uptimeSla,
          network_speed: d.networkSpeed,
          facilities: d.facilities,
        })
        .eq("id", d.id);

      if (error) return { ok: false, error: "Could not update region." };

      revalidateCatalog();
      return { ok: true, message: `${d.city} updated.` };
    }

    const { error } = await supabase.from("regions").insert({
      code: d.code,
      name: d.name,
      country: d.country,
      city: d.city,
      region_group: d.group,
      tier: d.tier,
      status: d.status,
      latency_ms: d.latencyMs,
      uptime_sla: d.uptimeSla,
      network_speed: d.networkSpeed,
      facilities: d.facilities,
    });

    if (error) {
      return {
        ok: false,
        error: "Could not add region. Ensure region code is unique.",
      };
    }

    revalidateCatalog();
    return { ok: true, message: `${d.city} added.` };
  } catch {
    return { ok: false, error: "Unexpected error saving region." };
  }
}

export async function toggleRegionStatusAction(
  id: string,
  nextStatus: "live" | "coming_soon"
): Promise<AdminActionResult> {
  const admin = await getVerifiedAdmin();
  if (!admin) return { ok: false, error: "Admin authorization required." };

  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) return { ok: false, error: "Invalid region ID." };

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("regions")
      .update({ status: nextStatus })
      .eq("id", parsedId.data);

    if (error) return { ok: false, error: "Could not update region status." };

    revalidateCatalog();
    return {
      ok: true,
      message:
        nextStatus === "live"
          ? "Region marked Live."
          : "Region marked Coming Soon.",
    };
  } catch {
    return { ok: false, error: "Unexpected error updating region." };
  }
}
