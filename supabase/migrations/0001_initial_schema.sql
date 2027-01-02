-- =============================================================================
-- Veltro Cloud — Initial Database Schema & Strict Row Level Security (RLS)
-- =============================================================================
-- Run this migration in the Supabase SQL Editor or via `supabase db push`.
-- Uses modern Supabase RLS best practices:
--   - RLS enabled on every single table
--   - `(select auth.uid())` wrapped for planner initPlan caching
--   - Explicit `TO authenticated` / `TO anon` role scoping
--   - Indexes on every FK and user_id column
--   - SECURITY DEFINER triggers locked with `SET search_path = ''`
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  company_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vps_plans (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default 'shared' check (category in ('shared', 'dedicated')),
  cpu_model text not null default 'AMD EPYC 9354P',
  vcpu integer not null check (vcpu > 0),
  ram_gb integer not null check (ram_gb > 0),
  storage_gb integer not null check (storage_gb > 0),
  bandwidth_tb integer not null check (bandwidth_tb > 0),
  port_speed_gbps integer not null default 10 check (port_speed_gbps > 0),
  price_monthly_usd numeric(10, 2) not null check (price_monthly_usd >= 0),
  price_hourly_usd numeric(10, 4) not null check (price_hourly_usd >= 0),
  description text not null default '',
  features text[] not null default '{}',
  badge text,
  is_popular boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.regions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  country text not null,
  city text not null,
  region_group text not null default 'asia' check (region_group in ('asia', 'europe', 'north-america')),
  tier text not null check (tier in ('Tier III', 'Tier IV')),
  status text not null default 'live' check (status in ('live', 'coming_soon')),
  latency_ms integer not null default 15 check (latency_ms >= 0),
  uptime_sla text not null default '99.99%',
  network_speed text not null default '40 Gbps',
  facilities text not null default ''
);

create table if not exists public.os_images (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  version text not null,
  category text not null,
  architecture text not null default 'x86_64',
  tagline text not null default '',
  is_active boolean not null default true
);

create table if not exists public.ssh_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  public_key text not null,
  fingerprint text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.vps_instances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id uuid references public.vps_plans(id) on delete set null,
  region_id uuid not null references public.regions(id) on delete restrict,
  os_image_id uuid not null references public.os_images(id) on delete restrict,
  hostname text not null,
  custom_ram_gb integer check (custom_ram_gb is null or (custom_ram_gb >= 2 and custom_ram_gb <= 64)),
  custom_vcpu integer check (custom_vcpu is null or (custom_vcpu >= 1 and custom_vcpu <= 16)),
  custom_storage_gb integer check (custom_storage_gb is null or (custom_storage_gb >= 40 and custom_storage_gb <= 1024)),
  monthly_price_usd numeric(10, 2) not null check (monthly_price_usd >= 0),
  status text not null default 'provisioning' check (status in ('provisioning', 'running', 'stopped', 'terminated')),
  ip_address text,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  instance_id uuid references public.vps_instances(id) on delete set null,
  amount_usd numeric(10, 2) not null check (amount_usd >= 0),
  status text not null default 'pending' check (status in ('paid', 'pending', 'failed')),
  billing_period_start timestamptz not null,
  billing_period_end timestamptz not null,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Performance Indexes (foreign keys & RLS predicate columns)
-- -----------------------------------------------------------------------------

create index if not exists idx_vps_plans_active_sort on public.vps_plans (is_active, sort_order);
create index if not exists idx_regions_status on public.regions (status);
create index if not exists idx_os_images_active on public.os_images (is_active);

create index if not exists idx_ssh_keys_user_id on public.ssh_keys (user_id);

create index if not exists idx_vps_instances_user_id on public.vps_instances (user_id);
create index if not exists idx_vps_instances_plan_id on public.vps_instances (plan_id);
create index if not exists idx_vps_instances_region_id on public.vps_instances (region_id);
create index if not exists idx_vps_instances_os_image_id on public.vps_instances (os_image_id);
create index if not exists idx_vps_instances_status on public.vps_instances (status);

create index if not exists idx_invoices_user_id on public.invoices (user_id);
create index if not exists idx_invoices_instance_id on public.invoices (instance_id);
create index if not exists idx_invoices_status on public.invoices (status);

-- -----------------------------------------------------------------------------
-- 3. Secure Triggers (profile auto-creation, updated_at, role protection)
-- -----------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Prevent authenticated users from self-escalating `role`
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role' then
    raise exception 'Role modification is not permitted';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_change on public.profiles;
create trigger profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_profile_role_change();

-- -----------------------------------------------------------------------------
-- 4. Row Level Security (RLS) Policies
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.vps_plans enable row level security;
alter table public.regions enable row level security;
alter table public.os_images enable row level security;
alter table public.ssh_keys enable row level security;
alter table public.vps_instances enable row level security;
alter table public.invoices enable row level security;

-- Public catalog tables: read-only for anon & authenticated
drop policy if exists "Public can view active vps_plans" on public.vps_plans;
create policy "Public can view active vps_plans"
  on public.vps_plans for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "Public can view regions" on public.regions;
create policy "Public can view regions"
  on public.regions for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can view active os_images" on public.os_images;
create policy "Public can view active os_images"
  on public.os_images for select
  to anon, authenticated
  using (is_active = true);

-- profiles: users can read and update only their own row (role locked via trigger)
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ssh_keys: users can select, insert, and delete only their own keys
drop policy if exists "Users can view own ssh_keys" on public.ssh_keys;
create policy "Users can view own ssh_keys"
  on public.ssh_keys for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert own ssh_keys" on public.ssh_keys;
create policy "Users can insert own ssh_keys"
  on public.ssh_keys for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete own ssh_keys" on public.ssh_keys;
create policy "Users can delete own ssh_keys"
  on public.ssh_keys for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- vps_instances: read-only for owners; all mutations go through validated Server Actions
drop policy if exists "Users can view own vps_instances" on public.vps_instances;
create policy "Users can view own vps_instances"
  on public.vps_instances for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- invoices: read-only for owners; all mutations go through validated Server Actions
drop policy if exists "Users can view own invoices" on public.invoices;
create policy "Users can view own invoices"
  on public.invoices for select
  to authenticated
  using ((select auth.uid()) = user_id);
