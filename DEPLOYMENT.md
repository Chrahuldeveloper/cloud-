# Veltro Cloud — Production Deployment Checklist

Follow these steps before launching to production on Vercel or your preferred Node.js host.

## 1. Run Supabase Schema & Seed Data
1. Create a new project in the [Supabase Dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor** and run both migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_requests_and_admin.sql`
3. Verify **Row Level Security (RLS)** is enabled on all 8 tables:
   - `profiles`, `vps_plans`, `regions`, `os_images`, `ssh_keys`, `vps_instances`, `invoices`, `server_requests`
4. Promote your own signed-up account to **Admin** to access `/admin`:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
     select id from auth.users where email = 'you@your-domain.com'
   );
   ```
4. Run `supabase/seed.sql` to populate the preset plans (`2GB`–`16GB` + Dedicated tiers), 6 global regions, and 4 OS images.
5. *(Optional)* Regenerate TypeScript types once you customize the schema:
   ```bash
   npx supabase gen types typescript --project-id <your-project-id> --schema public > src/types/database.types.ts
   ```

## 2. Configure Supabase Auth & SMTP
1. Navigate to **Authentication → URL Configuration**:
   - **Site URL:** `https://your-production-domain.com`
   - **Redirect URLs:**
     - `http://localhost:3000/api/auth/callback`
     - `https://your-production-domain.com/api/auth/callback`
2. Navigate to **Authentication → SMTP Settings**:
   - Configure a production SMTP provider (e.g., Resend, Postmark, Amazon SES) so signup verification emails are reliable and pass SPF/DKIM.
3. Confirm email confirmations are enabled under **Authentication → Providers → Email**.

## 3. Set Environment Variables in Hosting Provider
Configure these variables in Vercel / Railway / Fly / Render (copy `.env.example` locally into `.env.local` for development):

| Variable | Exposure | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Project URL from Supabase API settings |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Modern publishable key (`sb_publishable_xxx`) |
| `SUPABASE_SECRET_KEY` | **Server-Only** | Modern secret key (`sb_secret_xxx`) — **NEVER** prefix with `NEXT_PUBLIC_` |
| `NEXT_PUBLIC_APP_URL` | Public | Canonical site URL (e.g. `https://veltro.cloud`) |

## 4. Verify Secret Key Isolation & Security
1. Confirm `.env`, `.env.local`, and `.env*.local` are ignored by `.gitignore` and never committed.
2. Run a production build and verify `SUPABASE_SECRET_KEY` does not appear in `.next/static`:
   ```bash
   npm run build
   ```
   - `src/lib/env.server.ts`, `src/lib/supabase/admin.ts`, `src/lib/supabase/server.ts`, and `src/lib/dal.ts` all enforce `import "server-only"`. Next.js will fail the build immediately if any Client Component imports them.
3. Confirm `next.config.ts` serves production security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`) and sets `poweredByHeader: false`.
4. Smoke-test auth flows in production:
   - Sign up → email verification → `/api/auth/callback` → `/dashboard`
   - Unauthenticated access to `/dashboard` redirects cleanly to `/login`
   - Deploying from the Custom VPS Builder recomputes pricing server-side and creates a `provisioning` instance + `pending` invoice
   - Adding/removing an SSH key persists only for the authenticated user
