-- =============================================================================
-- Veltro Cloud — Seed Data (Idempotent)
-- =============================================================================
-- Run after 0001_initial_schema.sql in the Supabase SQL Editor or via CLI.
-- =============================================================================

-- 1. VPS Plans (Shared vCPU presets 2GB -> 16GB + Dedicated pinned-core tiers)
insert into public.vps_plans (
  slug, name, category, cpu_model, vcpu, ram_gb, storage_gb, bandwidth_tb,
  port_speed_gbps, price_monthly_usd, price_hourly_usd, description, features,
  badge, is_popular, is_active, sort_order
)
values
  (
    'starter-2g',
    'Starter',
    'shared',
    'AMD EPYC 9354P',
    1, 2, 40, 2, 10, 6.00, 0.0082,
    'Sharp entry compute for APIs, staging nodes, and personal apps.',
    array['Full root & SSH access', '1x Dedicated IPv4 + /64 IPv6', 'Always-on DDoS mitigation', 'Gen4 NVMe RAID-10 storage'],
    null, false, true, 1
  ),
  (
    'dev-4g',
    'Developer',
    'shared',
    'AMD EPYC 9354P',
    2, 4, 80, 4, 10, 12.00, 0.0164,
    'Balanced power for production apps, Docker stacks, and databases.',
    array['Full root & SSH access', '1x Dedicated IPv4 + /64 IPv6', 'Always-on DDoS mitigation', 'Free private VPC networking'],
    'Most Popular', true, true, 2
  ),
  (
    'pro-8g',
    'Pro',
    'shared',
    'AMD EPYC 9354P',
    4, 8, 160, 6, 10, 24.00, 0.0329,
    'High-throughput compute for SaaS backends, queues, and clusters.',
    array['Full root & SSH access', 'Priority NVMe IOPS allocation', 'Always-on DDoS mitigation', 'Free instant snapshot slot'],
    null, false, true, 3
  ),
  (
    'scale-16g',
    'Scale',
    'shared',
    'AMD EPYC 9354P',
    6, 16, 320, 8, 10, 48.00, 0.0658,
    'Serious headroom for high-traffic storefronts and analytical DBs.',
    array['Full root & SSH access', 'Priority NVMe IOPS allocation', 'Always-on DDoS mitigation', '3 free instant snapshot slots'],
    null, false, true, 4
  ),
  (
    'ded-4c-16g',
    'Core 4',
    'dedicated',
    'Dedicated EPYC 9554',
    4, 16, 240, 8, 25, 64.00, 0.0877,
    'Pinned physical cores with zero steal time for critical services.',
    array['100% dedicated CPU threads', '25 Gbps redundant uplink', 'Always-on DDoS mitigation', 'Automated daily backup ready'],
    null, false, true, 5
  ),
  (
    'ded-8c-32g',
    'Core 8',
    'dedicated',
    'Dedicated EPYC 9554',
    8, 32, 480, 12, 25, 128.00, 0.1753,
    'Engineered for Postgres primaries, CI runners, and real-time APIs.',
    array['100% dedicated CPU threads', '25 Gbps redundant uplink', 'Always-on DDoS mitigation', 'Hardware-level isolation'],
    'Best Value', true, true, 6
  ),
  (
    'ded-12c-48g',
    'Core 12',
    'dedicated',
    'Dedicated EPYC 9554',
    12, 48, 720, 16, 40, 192.00, 0.2630,
    'Heavy compute envelope for Kubernetes workers and game backends.',
    array['100% dedicated CPU threads', '40 Gbps cluster backbone', 'Always-on DDoS mitigation', 'Priority hardware replacement'],
    null, false, true, 7
  ),
  (
    'ded-16c-64g',
    'Core 16',
    'dedicated',
    'Dedicated EPYC 9554',
    16, 64, 1024, 20, 40, 256.00, 0.3507,
    'Bare-metal class throughput with instant cloud flexibility.',
    array['100% dedicated CPU threads', '40 Gbps cluster backbone', 'Custom BGP & private VLAN', 'Dedicated solutions engineer'],
    null, false, true, 8
  )
on conflict (slug) do update set
  name = excluded.name,
  category = excluded.category,
  cpu_model = excluded.cpu_model,
  vcpu = excluded.vcpu,
  ram_gb = excluded.ram_gb,
  storage_gb = excluded.storage_gb,
  bandwidth_tb = excluded.bandwidth_tb,
  port_speed_gbps = excluded.port_speed_gbps,
  price_monthly_usd = excluded.price_monthly_usd,
  price_hourly_usd = excluded.price_hourly_usd,
  description = excluded.description,
  features = excluded.features,
  badge = excluded.badge,
  is_popular = excluded.is_popular,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order;

-- 2. Global Datacenter Regions (6 regions)
insert into public.regions (
  code, name, country, city, region_group, tier, status, latency_ms,
  uptime_sla, network_speed, facilities
)
values
  ('bom', 'India (Mumbai)', 'India', 'Mumbai', 'asia', 'Tier IV', 'live', 9, '99.99%', '40 Gbps', 'Equinix MB2 · NIXI Peered'),
  ('sgp', 'Singapore', 'Singapore', 'Singapore', 'asia', 'Tier III', 'live', 14, '99.99%', '40 Gbps', 'Equinix SG3 · SGIX Peered'),
  ('fra', 'Frankfurt', 'Germany', 'Frankfurt', 'europe', 'Tier IV', 'live', 18, '99.99%', '40 Gbps', 'Interxion FRA14 · DE-CIX'),
  ('nyc', 'New York', 'United States', 'New York', 'north-america', 'Tier IV', 'live', 11, '99.99%', '40 Gbps', 'Equinix NY5 · NYIIX Peered'),
  ('lhr', 'London', 'United Kingdom', 'London', 'europe', 'Tier III', 'live', 15, '99.99%', '25 Gbps', 'Equinix LD8 · LINX Peered'),
  ('tyo', 'Tokyo', 'Japan', 'Tokyo', 'asia', 'Tier III', 'coming_soon', 22, '99.99%', '25 Gbps', 'Equinix TY4 · Launching Soon')
on conflict (code) do update set
  name = excluded.name,
  country = excluded.country,
  city = excluded.city,
  region_group = excluded.region_group,
  tier = excluded.tier,
  status = excluded.status,
  latency_ms = excluded.latency_ms,
  uptime_sla = excluded.uptime_sla,
  network_speed = excluded.network_speed,
  facilities = excluded.facilities;

-- 3. OS Images
insert into public.os_images (
  slug, name, version, category, architecture, tagline, is_active
)
values
  ('ubuntu-24.04', 'Ubuntu 24.04 LTS', '24.04', 'linux', 'x86_64', 'Noble Numbat · Default', true),
  ('debian-12', 'Debian 12', '12.8', 'linux', 'x86_64', 'Bookworm · Minimal & stable', true),
  ('rocky-9', 'Rocky Linux 9', '9.4', 'enterprise', 'x86_64', 'Enterprise RHEL-compatible', true),
  ('docker-ubuntu', 'Docker on Ubuntu', '27.x', 'app', 'x86_64', 'Ubuntu 24.04 + Docker Engine & Compose', true)
on conflict (slug) do update set
  name = excluded.name,
  version = excluded.version,
  category = excluded.category,
  architecture = excluded.architecture,
  tagline = excluded.tagline,
  is_active = excluded.is_active;
