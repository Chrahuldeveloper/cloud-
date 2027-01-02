/**
 * Domain types for VPS instances, OS images, datacenter regions, and plans.
 * Placeholder definitions to be aligned with Supabase schema once created.
 */

export type ServerStatus =
  | "provisioning"
  | "running"
  | "stopped"
  | "restarting"
  | "suspended"
  | "error";

export type PlanTier = "starter" | "developer" | "pro" | "scale" | "dedicated";

export type RegionGroup = "asia" | "europe" | "north-america";

export interface ServerRegion {
  id: string;
  code: string;
  name: string;
  country: string;
  city: string;
  group: RegionGroup;
  latencyMs: number;
  tier: "Tier III" | "Tier IV";
  uptimeSla: string;
  networkSpeed: string;
  available: boolean;
  facilities: string;
}

export interface OsImage {
  id: string;
  slug: string;
  name: string;
  family: "ubuntu" | "debian" | "rocky" | "almalinux" | "fedora" | "docker";
  version: string;
  architecture: "x86_64" | "arm64";
  tagline: string;
}

export interface ServerPlan {
  id: string;
  slug: string;
  name: string;
  tier: PlanTier;
  category: "shared" | "dedicated";
  vcpu: number;
  cpuModel: string;
  memoryGb: number;
  storageGb: number;
  storageType: "nvme" | "ssd";
  bandwidthTb: number;
  portSpeedGbps: number;
  priceMonthlyUsd: number;
  priceHourlyUsd: number;
  highlighted?: boolean;
  badge?: string;
  isActive?: boolean;
  sortOrder?: number;
  description: string;
  features: string[];
}

export interface ServerAddon {
  id: string;
  name: string;
  priceLabel: string;
  description: string;
  highlight?: boolean;
}

export interface ServerInstance {
  id: string;
  userId: string;
  hostname: string;
  status: ServerStatus;
  regionCode: string;
  planId: string;
  osImageId: string;
  ipv4Address: string | null;
  ipv6Address: string | null;
  specs: string;
  cpuUsagePct: number;
  ramUsagePct: number;
  monthlyUsd: number;
  createdAt: string;
  updatedAt: string;
}
