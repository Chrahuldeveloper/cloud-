-- =============================================================================
-- Veltro Cloud — Waitlist / Request-Driven Launch & Admin Management Migration
-- =============================================================================
-- Run after `0001_initial_schema.sql` in the Supabase SQL Editor.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. server_requests table
-- -----------------------------------------------------------------------------

create table if not exists public.server_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  full_name text not null check (char_length(trim(full_name)) >= 2 and char_length(full_name) <= 120),
  email text not null check (char_length(trim(email)) >= 5 and char_length(email) <= 160),
  phone text check (phone is null or char_length(phone) <= 40),
  company text check (company is null or char_length(company) <= 120),
  plan_id uuid references public.vps_plans(id) on delete set null,
  region_id uuid references public.regions(id) on delete set null,
  os_image_id uuid references public.os_images(id) on delete set null,
  custom_ram_gb integer check (custom_ram_gb is null or (custom_ram_gb >= 2 and custom_ram_gb <= 64)),
  custom_vcpu integer check (custom_vcpu is null or (custom_vcpu >= 1 and custom_vcpu <= 16)),
  custom_storage_gb integer check (custom_storage_gb is null or (custom_storage_gb >= 40 and custom_storage_gb <= 1024)),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'annual')),
  estimated_price_usd numeric(10, 2) not null check (estimated_price_usd >= 0),
  notes text check (notes is null or char_length(notes) <= 2000),
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'provisioned', 'closed')),
  internal_notes text check (internal_notes is null or char_length(internal_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast admin filtering, sorting, lookups, and FK joins
create index if not exists idx_server_requests_status on public.server_requests (status);
create index if not exists idx_server_requests_created_at on public.server_requests (created_at desc);
create index if not exists idx_server_requests_email on public.server_requests (email);
create index if not exists idx_server_requests_plan_id on public.server_requests (plan_id);
create index if not exists idx_server_requests_region_id on public.server_requests (region_id);
create index if not exists idx_server_requests_os_image_id on public.server_requests (os_image_id);

-- Auto-update `updated_at`
drop trigger if exists server_requests_set_updated_at on public.server_requests;
create trigger server_requests_set_updated_at
  before update on public.server_requests
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Admin helper predicate (cached per statement by Postgres)
-- -----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- 3. Strict RLS for server_requests
-- -----------------------------------------------------------------------------

alter table public.server_requests enable row level security;

-- Public visitors can submit new leads strictly with status = 'new'
drop policy if exists "Anyone can submit server_requests" on public.server_requests;
create policy "Anyone can submit server_requests"
  on public.server_requests for insert
  to anon, authenticated
  with check (status = 'new' and internal_notes is null);

-- Only admins can view, update, or delete requests
drop policy if exists "Admins can view all server_requests" on public.server_requests;
create policy "Admins can view all server_requests"
  on public.server_requests for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

drop policy if exists "Admins can update server_requests" on public.server_requests;
create policy "Admins can update server_requests"
  on public.server_requests for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

drop policy if exists "Admins can delete server_requests" on public.server_requests;
create policy "Admins can delete server_requests"
  on public.server_requests for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid())
        and role = 'admin'
    )
  );

-- -----------------------------------------------------------------------------
-- 4. Admin-only CRUD policies for catalog tables (vps_plans, regions, os_images)
-- -----------------------------------------------------------------------------

-- vps_plans
drop policy if exists "Admins can view all vps_plans" on public.vps_plans;
create policy "Admins can view all vps_plans"
  on public.vps_plans for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert vps_plans" on public.vps_plans;
create policy "Admins can insert vps_plans"
  on public.vps_plans for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update vps_plans" on public.vps_plans;
create policy "Admins can update vps_plans"
  on public.vps_plans for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete vps_plans" on public.vps_plans;
create policy "Admins can delete vps_plans"
  on public.vps_plans for delete
  to authenticated
  using ((select public.is_admin()));

-- regions
drop policy if exists "Admins can insert regions" on public.regions;
create policy "Admins can insert regions"
  on public.regions for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update regions" on public.regions;
create policy "Admins can update regions"
  on public.regions for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete regions" on public.regions;
create policy "Admins can delete regions"
  on public.regions for delete
  to authenticated
  using ((select public.is_admin()));

-- os_images
drop policy if exists "Admins can view all os_images" on public.os_images;
create policy "Admins can view all os_images"
  on public.os_images for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert os_images" on public.os_images;
create policy "Admins can insert os_images"
  on public.os_images for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update os_images" on public.os_images;
create policy "Admins can update os_images"
  on public.os_images for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete os_images" on public.os_images;
create policy "Admins can delete os_images"
  on public.os_images for delete
  to authenticated
  using ((select public.is_admin()));
