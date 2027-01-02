-- =============================================================================
-- Veltro Cloud — Explicit Table & Schema Privileges for Supabase Roles
-- =============================================================================
-- Fixes Postgres error 42501 ("permission denied for table profiles", etc.)
-- when default privileges are not granted to `anon`, `authenticated`, or
-- `service_role` in a Supabase project.
--
-- Row Level Security (RLS) policies defined in 0001 and 0002 continue to
-- strictly enforce row-level access on every table.
-- =============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- service_role (used strictly server-side via SUPABASE_SECRET_KEY)
-- -----------------------------------------------------------------------------
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all routines in schema public to service_role;

-- -----------------------------------------------------------------------------
-- anon (public unauthenticated visitors)
--   - Read-only on public catalog tables
--   - INSERT-only on server_requests (enforced by RLS: status = 'new')
-- -----------------------------------------------------------------------------
grant select on table public.vps_plans to anon;
grant select on table public.regions to anon;
grant select on table public.os_images to anon;
grant insert on table public.server_requests to anon;

-- -----------------------------------------------------------------------------
-- authenticated (logged-in users; row access strictly controlled by RLS)
-- -----------------------------------------------------------------------------
grant select, update on table public.profiles to authenticated;
grant select, insert, delete on table public.ssh_keys to authenticated;
grant select on table public.vps_instances to authenticated;
grant select on table public.invoices to authenticated;

-- Admin-only CRUD policies in 0002 restrict writes on catalog & requests to role = 'admin'
grant select, insert, update, delete on table public.vps_plans to authenticated;
grant select, insert, update, delete on table public.regions to authenticated;
grant select, insert, update, delete on table public.os_images to authenticated;
grant select, insert, update, delete on table public.server_requests to authenticated;

-- Helper function execution for RLS checks
grant execute on function public.is_admin() to authenticated;

-- Keep future tables accessible to service_role by default
alter default privileges in schema public
  grant all privileges on tables to service_role;
alter default privileges in schema public
  grant all privileges on sequences to service_role;
