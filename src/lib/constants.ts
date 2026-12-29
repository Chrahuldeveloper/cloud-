import type {
  OsImage,
  ServerAddon,
  ServerInstance,
  ServerPlan,
  ServerRegion,
} from "@/types/server.types";

/**
 * Single source of truth for brand configuration.
 * Change `BRAND_NAME` / `BRAND_SLUG` here to rebrand the entire site.
 */
export const BRAND_NAME = "Veltro";
export const BRAND_SLUG = "veltro";
export const APP_NAME = `${BRAND_NAME} Cloud`;
export const APP_TAGLINE = "Raw Speed. Pure Control.";
export const APP_DESCRIPTION =
  "Deploy AMD EPYC + Gen4 NVMe virtual and dedicated private servers starting at 2GB RAM. Instant provisioning, full root access, and transparent pricing with zero hidden egress fees.";
export const BRAND_DOMAIN = "veltro.cloud";
export const BRAND_EMAIL = "support@veltro.cloud";

export interface NavLink {
  label: string;
  href: string;
}

export const MARKETING_NAV_LINKS: NavLink[] = [
  { label: "Pricing", href: "/pricing" },
  { label: "Locations", href: "/locations" },
  { label: "Docs", href: "/docs" },
];

export const DASHBOARD_NAV_LINKS: NavLink[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "Servers", href: "/dashboard/servers" },
  { label: "Billing", href: "/dashboard/billing" },
  { label: "Settings", href: "/dashboard/settings" },
];

export const ANNUAL_DISCOUNT_MULTIPLIER = 0.8; // Save 20% billed annually

/**
 * Platform telemetry metrics shown in the live metrics strip.
 */
export interface PlatformMetric {
  label: string;
  value: number;
  decimals?: number;
  prefix?: string;
  suffix: string;
  detail: string;
}

export const PLATFORM_METRICS: PlatformMetric[] = [
  {
    label: "Network Uptime",
    value: 99.99,
    decimals: 2,
    suffix: "%",
    detail: "Multi-homed BGP SLA",
  },
  {
    label: "Avg Latency",
    value: 12,
    suffix: "ms",
    detail: "Direct peering exchanges",
  },
  {
    label: "Backbone Capacity",
    value: 40,
    suffix: "+ Gbps",
    detail: "Per hypervisor cluster",
  },
  {
    label: "Deploy Time",
    value: 25,
    suffix: "s",
    detail: "Clean OS to SSH prompt",
  },
];

/**
 * Preset Shared vCPU VPS plans starting at 2GB RAM.
 */
export const VPS_PLANS: ServerPlan[] = [
  {
    id: "plan-starter",
    slug: "starter-2g",
    name: "Starter",
    tier: "starter",
    category: "shared",
    vcpu: 1,
    cpuModel: "AMD EPYC 9354P",
    memoryGb: 2,
    storageGb: 40,
    storageType: "nvme",
    bandwidthTb: 2,
    portSpeedGbps: 10,
    priceMonthlyUsd: 6,
    priceHourlyUsd: 0.009,
    description: "Sharp entry compute for APIs, staging nodes, and personal apps.",
    features: [
      "Full root & SSH access",
      "1× Dedicated IPv4 + /64 IPv6",
      "Always-on DDoS mitigation",
      "Gen4 NVMe RAID-10 storage",
    ],
  },
  {
    id: "plan-developer",
    slug: "dev-4g",
    name: "Developer",
    tier: "developer",
    category: "shared",
    vcpu: 2,
    cpuModel: "AMD EPYC 9354P",
    memoryGb: 4,
    storageGb: 80,
    storageType: "nvme",
    bandwidthTb: 4,
    portSpeedGbps: 10,
    priceMonthlyUsd: 12,
    priceHourlyUsd: 0.018,
    highlighted: true,
    badge: "Most Popular",
    description: "Balanced power for production apps, Docker stacks, and databases.",
    features: [
      "Full root & SSH access",
      "1× Dedicated IPv4 + /64 IPv6",
      "Always-on DDoS mitigation",
      "Free private VPC networking",
    ],
  },
  {
    id: "plan-pro",
    slug: "pro-8g",
    name: "Pro",
    tier: "pro",
    category: "shared",
    vcpu: 4,
    cpuModel: "AMD EPYC 9354P",
    memoryGb: 8,
    storageGb: 160,
    storageType: "nvme",
    bandwidthTb: 6,
    portSpeedGbps: 10,
    priceMonthlyUsd: 24,
    priceHourlyUsd: 0.036,
    description: "High-throughput compute for SaaS backends, queues, and clusters.",
    features: [
      "Full root & SSH access",
      "Priority NVMe IOPS allocation",
      "Always-on DDoS mitigation",
      "Free instant snapshot slot",
    ],
  },
  {
    id: "plan-scale",
    slug: "scale-16g",
    name: "Scale",
    tier: "scale",
    category: "shared",
    vcpu: 6,
    cpuModel: "AMD EPYC 9354P",
    memoryGb: 16,
    storageGb: 320,
    storageType: "nvme",
    bandwidthTb: 8,
    portSpeedGbps: 10,
    priceMonthlyUsd: 48,
    priceHourlyUsd: 0.071,
    description: "Serious headroom for high-traffic storefronts and analytical DBs.",
    features: [
      "Full root & SSH access",
      "Priority NVMe IOPS allocation",
      "Always-on DDoS mitigation",
      "3 free instant snapshot slots",
    ],
  },
];

/**
 * Dedicated pinned-core plans for predictable sustained workloads.
 */
export const DEDICATED_PLANS: ServerPlan[] = [
  {
    id: "ded-4c",
    slug: "ded-4c-16g",
    name: "Core 4",
    tier: "dedicated",
    category: "dedicated",
    vcpu: 4,
    cpuModel: "Dedicated EPYC 9554",
    memoryGb: 16,
    storageGb: 240,
    storageType: "nvme",
    bandwidthTb: 8,
    portSpeedGbps: 25,
    priceMonthlyUsd: 64,
    priceHourlyUsd: 0.095,
    description: "Pinned physical cores with zero steal time for critical services.",
    features: [
      "100% dedicated CPU threads",
      "25 Gbps redundant uplink",
      "Always-on DDoS mitigation",
      "Automated daily backup ready",
    ],
  },
  {
    id: "ded-8c",
    slug: "ded-8c-32g",
    name: "Core 8",
    tier: "dedicated",
    category: "dedicated",
    vcpu: 8,
    cpuModel: "Dedicated EPYC 9554",
    memoryGb: 32,
    storageGb: 480,
    storageType: "nvme",
    bandwidthTb: 12,
    portSpeedGbps: 25,
    priceMonthlyUsd: 128,
    priceHourlyUsd: 0.175,
    highlighted: true,
    badge: "Best Value",
    description: "Engineered for Postgres primaries, CI runners, and real-time APIs.",
    features: [
      "100% dedicated CPU threads",
      "25 Gbps redundant uplink",
      "Always-on DDoS mitigation",
      "Hardware-level isolation",
    ],
  },
  {
    id: "ded-12c",
    slug: "ded-12c-48g",
    name: "Core 12",
    tier: "dedicated",
    category: "dedicated",
    vcpu: 12,
    cpuModel: "Dedicated EPYC 9554",
    memoryGb: 48,
    storageGb: 720,
    storageType: "nvme",
    bandwidthTb: 16,
    portSpeedGbps: 40,
    priceMonthlyUsd: 192,
    priceHourlyUsd: 0.263,
    description: "Heavy compute envelope for Kubernetes workers and game backends.",
    features: [
      "100% dedicated CPU threads",
      "40 Gbps cluster backbone",
      "Always-on DDoS mitigation",
      "Priority hardware replacement",
    ],
  },
  {
    id: "ded-16c",
    slug: "ded-16c-64g",
    name: "Core 16",
    tier: "dedicated",
    category: "dedicated",
    vcpu: 16,
    cpuModel: "Dedicated EPYC 9554",
    memoryGb: 64,
    storageGb: 1024,
    storageType: "nvme",
    bandwidthTb: 20,
    portSpeedGbps: 40,
    priceMonthlyUsd: 256,
    priceHourlyUsd: 0.351,
    description: "Bare-metal class throughput with instant cloud flexibility.",
    features: [
      "100% dedicated CPU threads",
      "40 Gbps cluster backbone",
      "Custom BGP & private VLAN",
      "Dedicated solutions engineer",
    ],
  },
];

export const ALL_PLANS: ServerPlan[] = [...VPS_PLANS, ...DEDICATED_PLANS];

/**
 * Custom VPS builder pricing unit rates (USD per month).
 */
export const CUSTOM_BUILDER_RATES = {
  baseMonthlyUsd: 0,
  perRamGbMonthlyUsd: 1.5, // e.g., 2GB = $3
  perVcpuMonthlyUsd: 2.0, // e.g., 1 vCPU = $2
  perStorageGbMonthlyUsd: 0.05, // e.g., 40GB = $2 (minus $1 bundle discount)
  bundleAdjustmentUsd: 1, // keeps 2GB / 1 vCPU / 40GB = $6/mo exact match!
  hoursPerMonth: 730,
};

/**
 * Global datacenter regions.
 */
export const DATACENTER_REGIONS: ServerRegion[] = [
  {
    id: "reg-bom1",
    code: "blr1",
    name: "India (Mumbai)",
    country: "India",
    city: "Mumbai",
    group: "asia",
    latencyMs: 9,
    tier: "Tier IV",
    uptimeSla: "99.99%",
    networkSpeed: "40 Gbps",
    available: true,
    facilities: "Equinix MB2 · NIXI Peered",
  },
  {
    id: "reg-sin1",
    code: "sgp1",
    name: "Singapore",
    country: "Singapore",
    city: "Singapore",
    group: "asia",
    latencyMs: 14,
    tier: "Tier III",
    uptimeSla: "99.99%",
    networkSpeed: "40 Gbps",
    available: true,
    facilities: "Equinix SG3 · SGIX Peered",
  },
  {
    id: "reg-fra1",
    code: "fra1",
    name: "Frankfurt",
    country: "Germany",
    city: "Frankfurt",
    group: "europe",
    latencyMs: 18,
    tier: "Tier IV",
    uptimeSla: "99.99%",
    networkSpeed: "40 Gbps",
    available: true,
    facilities: "Interxion FRA14 · DE-CIX",
  },
  {
    id: "reg-nyc1",
    code: "nyc1",
    name: "New York",
    country: "United States",
    city: "New York",
    group: "north-america",
    latencyMs: 11,
    tier: "Tier IV",
    uptimeSla: "99.99%",
    networkSpeed: "40 Gbps",
    available: true,
    facilities: "Equinix NY5 · NYIIX Peered",
  },
  {
    id: "reg-lon1",
    code: "lon1",
    name: "London",
    country: "United Kingdom",
    city: "London",
    group: "europe",
    latencyMs: 15,
    tier: "Tier III",
    uptimeSla: "99.99%",
    networkSpeed: "25 Gbps",
    available: true,
    facilities: "Equinix LD8 · LINX Peered",
  },
  {
    id: "reg-tyo1",
    code: "tyo1",
    name: "Tokyo",
    country: "Japan",
    city: "Tokyo",
    group: "asia",
    latencyMs: 22,
    tier: "Tier III",
    uptimeSla: "99.99%",
    networkSpeed: "25 Gbps",
    available: false,
    facilities: "Equinix TY4 · Launching Q2",
  },
];

/**
 * 1-Click OS Images & templates.
 */
export const OS_IMAGES: OsImage[] = [
  {
    id: "os-ubuntu-24",
    slug: "ubuntu-24.04",
    name: "Ubuntu 24.04 LTS",
    family: "ubuntu",
    version: "24.04",
    architecture: "x86_64",
    tagline: "Noble Numbat · Default",
  },
  {
    id: "os-debian-12",
    slug: "debian-12",
    name: "Debian 12",
    family: "debian",
    version: "12.8",
    architecture: "x86_64",
    tagline: "Bookworm · Minimal & stable",
  },
  {
    id: "os-rocky-9",
    slug: "rocky-9",
    name: "Rocky Linux 9",
    family: "rocky",
    version: "9.4",
    architecture: "x86_64",
    tagline: "Enterprise RHEL-compatible",
  },
  {
    id: "os-docker",
    slug: "docker-ce",
    name: "Docker Ready",
    family: "docker",
    version: "27.x",
    architecture: "x86_64",
    tagline: "Ubuntu + Docker Engine & Compose",
  },
];

/**
 * Optional add-ons displayed on the dedicated Pricing page.
 */
export const SERVER_ADDONS: ServerAddon[] = [
  {
    id: "addon-backups",
    name: "Automated Backups",
    priceLabel: "20% of plan",
    description:
      "Daily off-node encrypted snapshots retained for 7 days with one-click restore to any instance.",
    highlight: true,
  },
  {
    id: "addon-ipv4",
    name: "Extra Dedicated IPv4",
    priceLabel: "$2 / mo",
    description:
      "Assign additional floating or static IPv4 addresses for TLS termination, mail relays, or multi-tenant apps.",
  },
  {
    id: "addon-support",
    name: "Managed Support",
    priceLabel: "$49 / mo",
    description:
      "24/7 direct Slack & ticket access to senior Linux systems engineers with a 15-minute response SLA.",
  },
];

/**
 * Frequently Asked Questions.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Do I get full root access on every VPS?",
    answer:
      "Yes. Every Veltro server ships with full root SSH access, a clean kernel, your choice of Linux image, and complete control over firewall rules, packages, and Docker workloads.",
  },
  {
    question: "Can I upgrade RAM, vCPU, or NVMe storage later?",
    answer:
      "Yes. You can scale vertically from 2GB Starter all the way up to 64GB custom nodes or Dedicated Core instances with minimal reboot downtime and no IP address changes.",
  },
  {
    question: "Is DDoS protection really included free?",
    answer:
      "Always-on L3/L4 DDoS scrubbing is enabled across every region by default at no extra cost. Legitimate traffic continues flowing cleanly while volumetric attacks are absorbed at the edge.",
  },
  {
    question: "How do snapshots and automated backups work?",
    answer:
      "Manual on-demand snapshots capture your NVMe volume atomically so you can roll back before risky upgrades. Automated daily backups retain 7 rolling restore points off-node.",
  },
  {
    question: "How does billing work — hourly or monthly?",
    answer:
      "Instances are metered hourly and capped at the monthly plan price so you never pay more than the advertised rate. Switch to Annual billing to lock in a flat 20% discount.",
  },
  {
    question: "Are there hidden bandwidth or egress overage fees?",
    answer:
      "Never. Every plan includes generous outbound transfer (2TB to 20TB), and inbound traffic is always free. You can configure optional alerts before approaching your transfer quota.",
  },
];

/**
 * Mock servers for the UI-only Dashboard previews.
 */
export const MOCK_SERVERS: ServerInstance[] = [
  {
    id: "srv-01",
    userId: "demo-user",
    hostname: `prod-api-01.blr1.${BRAND_DOMAIN}`,
    status: "running",
    regionCode: "blr1 · Mumbai",
    planId: "plan-developer",
    osImageId: "os-ubuntu-24",
    ipv4Address: "149.28.114.42",
    ipv6Address: "2401:c080:1400::42",
    specs: "2 vCPU · 4 GB RAM · 80 GB NVMe",
    cpuUsagePct: 34,
    ramUsagePct: 61,
    monthlyUsd: 12,
    createdAt: "2026-11-12T10:15:00Z",
    updatedAt: "2026-12-29T16:40:00Z",
  },
  {
    id: "srv-02",
    userId: "demo-user",
    hostname: `db-replica-01.fra1.${BRAND_DOMAIN}`,
    status: "running",
    regionCode: "fra1 · Frankfurt",
    planId: "plan-pro",
    osImageId: "os-debian-12",
    ipv4Address: "194.163.88.19",
    ipv6Address: "2a02:c207:2001::19",
    specs: "4 vCPU · 8 GB RAM · 160 GB NVMe",
    cpuUsagePct: 52,
    ramUsagePct: 74,
    monthlyUsd: 24,
    createdAt: "2026-11-28T08:00:00Z",
    updatedAt: "2026-12-29T16:40:00Z",
  },
  {
    id: "srv-03",
    userId: "demo-user",
    hostname: `edge-worker-02.sgp1.${BRAND_DOMAIN}`,
    status: "provisioning",
    regionCode: "sgp1 · Singapore",
    planId: "plan-starter",
    osImageId: "os-docker",
    ipv4Address: null,
    ipv6Address: null,
    specs: "1 vCPU · 2 GB RAM · 40 GB NVMe",
    cpuUsagePct: 0,
    ramUsagePct: 0,
    monthlyUsd: 6,
    createdAt: "2026-12-29T16:38:00Z",
    updatedAt: "2026-12-29T16:40:00Z",
  },
];

export const MOCK_INVOICES = [
  {
    id: "INV-2026-012",
    date: "Dec 01, 2026",
    amount: "$42.00",
    status: "Paid",
    period: "Nov 2026 Usage",
  },
  {
    id: "INV-2026-011",
    date: "Nov 01, 2026",
    amount: "$36.00",
    status: "Paid",
    period: "Oct 2026 Usage",
  },
  {
    id: "INV-2026-010",
    date: "Oct 01, 2026",
    amount: "$18.00",
    status: "Paid",
    period: "Sep 2026 Usage",
  },
];

/**
 * Helper to compute real-time pricing for the Custom VPS Builder.
 */
export function calculateCustomPrice(
  ramGb: number,
  vcpu: number,
  storageGb: number,
  annual: boolean
) {
  const rawMonthly =
    CUSTOM_BUILDER_RATES.baseMonthlyUsd +
    ramGb * CUSTOM_BUILDER_RATES.perRamGbMonthlyUsd +
    vcpu * CUSTOM_BUILDER_RATES.perVcpuMonthlyUsd +
    storageGb * CUSTOM_BUILDER_RATES.perStorageGbMonthlyUsd -
    CUSTOM_BUILDER_RATES.bundleAdjustmentUsd;

  const monthlyBase = Math.max(6, Math.round(rawMonthly * 100) / 100);
  const monthly = annual
    ? Math.round(monthlyBase * ANNUAL_DISCOUNT_MULTIPLIER * 100) / 100
    : monthlyBase;
  const hourly = monthly / CUSTOM_BUILDER_RATES.hoursPerMonth;

  return {
    monthly,
    monthlyBase,
    hourly,
    annualSavingsPerYear: Math.round((monthlyBase - monthlyBase * ANNUAL_DISCOUNT_MULTIPLIER) * 12),
  };
}
