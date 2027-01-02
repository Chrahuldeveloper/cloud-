import "server-only";
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import {
  ALL_PLANS,
  DATACENTER_REGIONS,
  OS_IMAGES,
} from "@/lib/constants";
import { createPublicClient } from "@/lib/supabase/public";
import type { OsImage, ServerPlan, ServerRegion } from "@/types/server.types";

export const CATALOG_CACHE_TAG = "catalog";

export interface CatalogData {
  plans: ServerPlan[];
  regions: ServerRegion[];
  osImages: OsImage[];
  source: "supabase" | "fallback";
}

function mapOsFamily(category: string, slug: string): OsImage["family"] {
  if (slug.includes("ubuntu") && !slug.includes("docker")) return "ubuntu";
  if (slug.includes("debian")) return "debian";
  if (slug.includes("rocky")) return "rocky";
  if (slug.includes("alma")) return "almalinux";
  if (slug.includes("fedora")) return "fedora";
  if (slug.includes("docker") || category === "app") return "docker";
  return "ubuntu";
}

/**
 * Fetches public catalog data (`vps_plans`, `regions`, `os_images`) using the
 * cookie-free anonymous Supabase client inside Next.js 16 `"use cache"`.
 *
 * Tagged with `catalog` so admin CRUD actions immediately purge stale data via
 * `updateTag("catalog")` / `revalidatePath()`.
 */
async function fetchCachedCatalog(): Promise<CatalogData> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");

  const supabase = createPublicClient();
  if (!supabase) {
    return {
      plans: ALL_PLANS,
      regions: DATACENTER_REGIONS,
      osImages: OS_IMAGES,
      source: "fallback",
    };
  }

  try {
    const [plansRes, regionsRes, osRes] = await Promise.all([
      supabase
        .from("vps_plans")
        .select(
          "id, slug, name, category, cpu_model, vcpu, ram_gb, storage_gb, bandwidth_tb, port_speed_gbps, price_monthly_usd, price_hourly_usd, description, features, badge, is_popular, sort_order"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("regions")
        .select(
          "id, code, name, country, city, region_group, tier, status, latency_ms, uptime_sla, network_speed, facilities"
        )
        .order("latency_ms", { ascending: true }),
      supabase
        .from("os_images")
        .select("id, slug, name, version, category, architecture, tagline")
        .eq("is_active", true)
        .order("name", { ascending: true }),
    ]);

    const plans: ServerPlan[] =
      !plansRes.error && plansRes.data && plansRes.data.length > 0
        ? plansRes.data.map((row) => ({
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
            isActive: true,
            sortOrder: row.sort_order,
            description: row.description,
            features: row.features ?? [],
          }))
        : ALL_PLANS;

    const regions: ServerRegion[] =
      !regionsRes.error && regionsRes.data && regionsRes.data.length > 0
        ? regionsRes.data.map((row) => ({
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
          }))
        : DATACENTER_REGIONS;

    const osImages: OsImage[] =
      !osRes.error && osRes.data && osRes.data.length > 0
        ? osRes.data.map((row) => ({
            id: row.id,
            slug: row.slug,
            name: row.name,
            family: mapOsFamily(row.category, row.slug),
            version: row.version,
            architecture:
              row.architecture === "arm64" ? "arm64" : "x86_64",
            tagline: row.tagline,
          }))
        : OS_IMAGES;

    const usedLive =
      (!plansRes.error && Boolean(plansRes.data?.length)) ||
      (!regionsRes.error && Boolean(regionsRes.data?.length)) ||
      (!osRes.error && Boolean(osRes.data?.length));

    return {
      plans,
      regions,
      osImages,
      source: usedLive ? "supabase" : "fallback",
    };
  } catch {
    return {
      plans: ALL_PLANS,
      regions: DATACENTER_REGIONS,
      osImages: OS_IMAGES,
      source: "fallback",
    };
  }
}

export const getCatalogData = cache(fetchCachedCatalog);
