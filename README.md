# Veltro Cloud

Production-ready Next.js (App Router + TypeScript) and Supabase project foundation for a VPS / Virtual & Private Server hosting startup.

> **Scaffold status:** No backend business logic, payment integrations, or live database queries are implemented yet. All API routes (except `/api/health`), Server Actions, services, and Supabase helpers are clean placeholders ready for integration.

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript, Turbopack, `src/` directory)
- **Styling & UI:** Tailwind CSS v4, `shadcn/ui` (dark-mode cloud theme), `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `tw-animate-css`
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Client Data / State:** `@tanstack/react-query`
- **Database & Auth SDKs:** `@supabase/supabase-js`, `@supabase/ssr` (cookie-based SSR clients)
- **Linting:** ESLint (`eslint-config-next`)

## Folder Structure

```text
.
├── .env.example
├── components.json
├── supabase/
│   ├── migrations/
│   │   └── .gitkeep
│   └── seed.sql
└── src/
    ├── app/
    │   ├── (marketing)/             # Public website
    │   │   ├── layout.tsx
    │   │   ├── page.tsx             # Home / Hero + previews
    │   │   ├── pricing/page.tsx     # VPS & dedicated plans
    │   │   ├── locations/page.tsx   # Datacenter regions
    │   │   └── docs/page.tsx        # Documentation hub
    │   ├── (auth)/                  # Authentication route group
    │   │   ├── layout.tsx
    │   │   ├── login/page.tsx
    │   │   └── signup/page.tsx
    │   ├── (dashboard)/             # Future client control panel
    │   │   ├── layout.tsx
    │   │   └── dashboard/
    │   │       ├── page.tsx         # Overview
    │   │       ├── servers/page.tsx # Manage VPS instances
    │   │       ├── billing/page.tsx # Invoices & balance
    │   │       └── settings/page.tsx
    │   ├── api/                     # Route Handlers
    │   │   ├── health/route.ts      # GET -> { status: "ok" } (200)
    │   │   ├── servers/route.ts     # Stub -> 501 Not Implemented
    │   │   ├── billing/route.ts     # Stub -> 501 Not Implemented
    │   │   └── auth/callback/route.ts # Stub -> 501 Not Implemented
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   └── providers.tsx            # TanStack Query provider
    ├── components/
    │   ├── ui/                      # shadcn/ui primitives (button, card, badge, input, label, separator)
    │   ├── layout/                  # Navbar, Footer, DashboardSidebar
    │   ├── marketing/               # Hero, FeatureGrid, PricingCards, RegionMap
    │   └── dashboard/               # ServerCard, StatusBadge
    ├── lib/
    │   ├── utils.ts                 # cn() helper (clsx + tailwind-merge)
    │   ├── env.ts                   # Safe Zod environment validator
    │   ├── constants.ts             # App metadata, nav links, dummy plans & regions
    │   └── supabase/
    │       ├── client.ts            # Browser client (createBrowserClient)
    │       ├── server.ts            # Server client (createServerClient + cookies())
    │       └── proxy.ts             # Session refresh helper (updateSession / getClaims)
    ├── actions/                     # Server Action stubs
    │   ├── servers.actions.ts
    │   └── billing.actions.ts
    ├── services/                    # Future backend service wrappers
    │   ├── hypervisor.service.ts
    │   └── email.service.ts
    ├── hooks/                       # Custom React hooks
    │   └── use-mounted.ts
    └── types/                       # Domain & DB TypeScript types
        ├── server.types.ts
        ├── billing.types.ts
        └── database.types.ts
```

## Environment Variables

Copy `.env.example` to `.env.local` when you are ready to connect Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The app builds and runs cleanly even if `.env.local` is missing because `src/lib/env.ts` uses `safeParse` and `src/lib/supabase/proxy.ts` exits early when credentials are unset.

## Commands

```bash
# Start development server
npm run dev

# Type-check with TypeScript
npx tsc --noEmit

# Run ESLint
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

## Adding More `shadcn/ui` Components

```bash
npx shadcn@latest add dialog table dropdown-menu tabs toast
```

## Supabase Next Steps

1. Create a Supabase project and fill in `.env.local`.
2. Add SQL migrations under `supabase/migrations/` and local seed data in `supabase/seed.sql`.
3. Generate types into `src/types/database.types.ts`:
   ```bash
   npx supabase gen types typescript --project-id <your-project-id> --schema public > src/types/database.types.ts
   ```
4. Wire `updateSession` from `src/lib/supabase/proxy.ts` inside `src/proxy.ts` to refresh sessions and protect `/dashboard` routes.
