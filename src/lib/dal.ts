import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { isSupabaseAdminConfigured } from "@/lib/env.server";
import { getUserRoleById } from "@/lib/role";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";
import type { BillingCycle, RequestStatus, ServerRequestRecord } from "@/types/request.types";
import type { ServerPlan, ServerRegion } from "@/types/server.types";

export interface UserRequestSummary {
  id: string;
  referenceCode: string;
  status: RequestStatus;
  billingCycle: BillingCycle;
  estimatedPriceUsd: number;
  specs: string;
  regionLabel: string;
  createdAt: string;
}

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type SshKeyRow = Database["public"]["Tables"]["ssh_keys"]["Row"];
export type InvoiceRow = Database["public"]["Tables"]["invoices"]["Row"];

export interface VerifiedUser {
  userId: string;
  email: string | null;
}

export interface DashboardInstance {
  id: string;
  hostname: string;
  status: "provisioning" | "running" | "stopped" | "terminated";
  ipAddress: string | null;
  monthlyPriceUsd: number;
  regionLabel: string;
  regionCode: string;
  osName: string;
  specs: string;
  createdAt: string;
}

/**
 * Data Access Layer (DAL) — authoritative server-side auth & queries.
 *
 * Always validates sessions via `supabase.auth.getClaims()` (NEVER `getSession()`).
 * Memoized per-request with React `cache()`.
 */
export const getVerifiedUser = cache(async (): Promise<VerifiedUser | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims?.sub) {
      return null;
    }

    const emailClaim = data.claims.email;
    return {
      userId: data.claims.sub,
      email: typeof emailClaim === "string" ? emailClaim : null,
    };
  } catch {
    return null;
  }
});

/**
 * Requires an authenticated user or redirects to `/login`.
 */
export async function requireUser(): Promise<VerifiedUser> {
  const user = await getVerifiedUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

/**
 * Verifies BOTH:
 *  1. Authenticated user via `supabase.auth.getClaims()` (`claims.sub`)
 *  2. `profiles.role === 'admin'` via server-only secret-key lookup so RLS
 *     can never silently return `null` for a real admin.
 */
export const getVerifiedAdmin = cache(
  async (): Promise<VerifiedUser | null> => {
    const user = await getVerifiedUser();
    if (!user) return null;

    const role = await getUserRoleById(user.userId);
    if (role !== "admin") {
      return null;
    }

    return user;
  }
);

/**
 * Requires an authenticated admin user or redirects cleanly to `/login`.
 */
export async function requireAdmin(
  nextPath = "/admin"
): Promise<VerifiedUser> {
  const user = await getVerifiedUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const role = await getUserRoleById(user.userId);
  if (role !== "admin") {
    redirect("/");
  }

  return user;
}

export const getCurrentProfile = cache(async (): Promise<ProfileRow | null> => {
  const user = await getVerifiedUser();
  if (!user) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, company_name, role, created_at, updated_at")
      .eq("id", user.userId)
      .maybeSingle();

    if (error) return null;
    return data;
  } catch {
    return null;
  }
});

export const getUserInstances = cache(
  async (): Promise<DashboardInstance[]> => {
    const user = await getVerifiedUser();
    if (!user) return [];

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("vps_instances")
        .select(
          `
          id,
          hostname,
          status,
          ip_address,
          monthly_price_usd,
          custom_ram_gb,
          custom_vcpu,
          custom_storage_gb,
          created_at,
          plan:vps_plans(name, vcpu, ram_gb, storage_gb),
          region:regions(code, city, name),
          os_image:os_images(name)
        `
        )
        .eq("user_id", user.userId)
        .order("created_at", { ascending: false });

      if (error || !data) return [];

      return data.map((row) => {
        const plan = row.plan;
        const region = row.region;
        const osImage = row.os_image;

        const vcpu = row.custom_vcpu ?? plan?.vcpu ?? 1;
        const ramGb = row.custom_ram_gb ?? plan?.ram_gb ?? 2;
        const storageGb = row.custom_storage_gb ?? plan?.storage_gb ?? 40;
        const storageLabel =
          storageGb >= 1024 ? "1 TB NVMe" : `${storageGb} GB NVMe`;

        return {
          id: row.id,
          hostname: row.hostname,
          status: row.status,
          ipAddress: row.ip_address,
          monthlyPriceUsd: Number(row.monthly_price_usd),
          regionCode: region?.code ?? "bom",
          regionLabel: region
            ? `${region.code} · ${region.city}`
            : "Unknown region",
          osName: osImage?.name ?? "Linux",
          specs: `${vcpu} vCPU · ${ramGb} GB RAM · ${storageLabel}`,
          createdAt: row.created_at,
        };
      });
    } catch {
      return [];
    }
  }
);

export const getUserSshKeys = cache(async (): Promise<SshKeyRow[]> => {
  const user = await getVerifiedUser();
  if (!user) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("ssh_keys")
      .select("id, user_id, name, public_key, fingerprint, created_at")
      .eq("user_id", user.userId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
});

export const getUserInvoices = cache(async (): Promise<InvoiceRow[]> => {
  const user = await getVerifiedUser();
  if (!user) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("invoices")
      .select(
        "id, user_id, instance_id, amount_usd, status, billing_period_start, billing_period_end, created_at"
      )
      .eq("user_id", user.userId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
});

/**
 * Returns the authenticated user's own submitted server requests matching their
 * verified email claim. NEVER selects or exposes `internal_notes`.
 */
export const getMySubmittedRequests = cache(
  async (): Promise<UserRequestSummary[]> => {
    const user = await getVerifiedUser();
    if (!user?.email || !isSupabaseAdminConfigured()) {
      return [];
    }

    try {
      const admin = createAdminClient();
      const { data, error } = await admin
        .from("server_requests")
        .select(
          `
          id,
          reference_code,
          status,
          billing_cycle,
          estimated_price_usd,
          custom_ram_gb,
          custom_vcpu,
          custom_storage_gb,
          created_at,
          plan:vps_plans(name),
          region:regions(code, city)
        `
        )
        .eq("email", user.email.toLowerCase())
        .order("created_at", { ascending: false })
        .limit(10);

      if (error || !data) return [];

      return data.map((row) => {
        const cpu = row.custom_vcpu ?? 1;
        const ram = row.custom_ram_gb ?? 2;
        const storage = row.custom_storage_gb ?? 40;
        const storageLabel =
          storage >= 1024 ? "1 TB NVMe" : `${storage} GB NVMe`;

        return {
          id: row.id,
          referenceCode: row.reference_code,
          status: row.status,
          billingCycle: row.billing_cycle,
          estimatedPriceUsd: Number(row.estimated_price_usd),
          specs: row.plan?.name
            ? `${row.plan.name} (${cpu} vCPU · ${ram} GB · ${storageLabel})`
            : `${cpu} vCPU · ${ram} GB RAM · ${storageLabel}`,
          regionLabel: row.region
            ? `${row.region.city} (${row.region.code})`
            : "Selected region",
          createdAt: row.created_at,
        };
      });
    } catch {
      return [];
    }
  }
);

export const getAllServerRequests = cache(
  async (): Promise<ServerRequestRecord[]> => {
    const admin = await getVerifiedAdmin();
    if (!admin) return [];

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("server_requests")
        .select(
          `
          id,
          reference_code,
          full_name,
          email,
          phone,
          company,
          plan_id,
          region_id,
          os_image_id,
          custom_ram_gb,
          custom_vcpu,
          custom_storage_gb,
          billing_cycle,
          estimated_price_usd,
          notes,
          status,
          internal_notes,
          created_at,
          updated_at,
          plan:vps_plans(name),
          region:regions(code, city, name),
          os_image:os_images(slug, name)
        `
        )
        .order("created_at", { ascending: false });

      if (error || !data) return [];

      return data.map((row) => ({
        id: row.id,
        referenceCode: row.reference_code,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        company: row.company,
        planId: row.plan_id,
        planName: row.plan?.name ?? null,
        regionId: row.region_id,
        regionCode: row.region?.code ?? "bom",
        regionLabel: row.region
          ? `${row.region.city} (${row.region.code})`
          : "Any region",
        osImageId: row.os_image_id,
        osSlug: row.os_image?.slug ?? "ubuntu-24.04",
        osName: row.os_image?.name ?? "Ubuntu 24.04 LTS",
        customRamGb: row.custom_ram_gb,
        customVcpu: row.custom_vcpu,
        customStorageGb: row.custom_storage_gb,
        billingCycle: row.billing_cycle,
        estimatedPriceUsd: Number(row.estimated_price_usd),
        notes: row.notes,
        status: row.status,
        internalNotes: row.internal_notes,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));
    } catch {
      return [];
    }
  }
);

export const getAdminPlans = cache(async (): Promise<ServerPlan[]> => {
  const admin = await getVerifiedAdmin();
  if (!admin) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("vps_plans")
      .select(
        "id, slug, name, category, cpu_model, vcpu, ram_gb, storage_gb, bandwidth_tb, port_speed_gbps, price_monthly_usd, price_hourly_usd, description, features, badge, is_popular, is_active, sort_order"
      )
      .order("sort_order", { ascending: true });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      tier:
        row.category === "dedicated"
          ? "dedicated"
          : row.ram_gb <= 2
            ? "starter"
            : row.ram_gb <= 4
              ? "developer"
              : row.ram_gb <= 8
                ? "pro"
                : "scale",
      category: row.category,
      vcpu: row.vcpu,
      cpuModel: row.cpu_model,
      memoryGb: row.ram_gb,
      storageGb: row.storage_gb,
      storageType: "nvme",
      bandwidthTb: row.bandwidth_tb,
      portSpeedGbps: row.port_speed_gbps,
      priceMonthlyUsd: Number(row.price_monthly_usd),
      priceHourlyUsd: Number(row.price_hourly_usd),
      highlighted: row.is_popular,
      badge: row.badge ?? undefined,
      isActive: row.is_active,
      sortOrder: row.sort_order,
      description: row.description,
      features: row.features ?? [],
    }));
  } catch {
    return [];
  }
});

export const getAdminRegions = cache(async (): Promise<ServerRegion[]> => {
  const admin = await getVerifiedAdmin();
  if (!admin) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("regions")
      .select(
        "id, code, name, country, city, region_group, tier, status, latency_ms, uptime_sla, network_speed, facilities"
      )
      .order("latency_ms", { ascending: true });

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      country: row.country,
      city: row.city,
      group: row.region_group,
      latencyMs: row.latency_ms,
      tier: row.tier,
      uptimeSla: row.uptime_sla,
      networkSpeed: row.network_speed,
      available: row.status === "live",
      facilities: row.facilities,
    }));
  } catch {
    return [];
  }
});
