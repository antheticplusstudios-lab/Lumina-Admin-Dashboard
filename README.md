# Lumina Admin Suite

**A premium, animated, fully responsive admin dashboard template.**
React 19 · TypeScript · TanStack Router · Tailwind v4 · Supabase

Built by **AntheticPlus Studios** · © 2026

---

## Table of Contents

1. [What Is This?](#what-is-this)
2. [Highlights](#highlights)
3. [Tech Stack](#tech-stack)
4. [Quick Start Checklist](#quick-start-checklist)
5. [Full Setup Guide](#full-setup-guide)
6. [Project Structure](#project-structure)
7. [Routes](#routes)
8. [Authentication & Roles](#authentication--roles)
9. [Customisation](#customisation)
10. [Troubleshooting](#troubleshooting)
11. [Scripts](#scripts)
12. [Licence](#licence)

---

## What Is This?

Lumina Admin Suite is a **template**, not a finished app connected to a live business. Think of it like a fully furnished show-home: every room is built, decorated, and wired for electricity — but you move your own furniture in.

Out of the box, three things are **fully functional and connected to a real database**:

- **Authentication** — sign up / sign in / sign out
- **Admin Users** — role management, enable/disable accounts
- **Activity Log** — records real login/signup events

Every other page (Dashboard, Analytics, Orders, Products, Customers, Payments, Messages, Integrations, Reports) ships with **realistic example data** so the template looks and feels complete out of the box. You will connect these to your own database tables — see [§9 Connecting Your Own Data](#step-9--connecting-your-own-data).

This is normal for any admin dashboard template — the value is the design system, the auth/roles engine, and the page scaffolding, which would otherwise take days to build from scratch.

---

## Highlights

- **Auth out of the box** — email + password, first user becomes admin automatically, all dashboard routes are guarded, disabled accounts are blocked at sign-in.
- **Theme Studio** — floating palette button on every page: live primary/accent colours, 8 Google fonts, corner-radius slider, persisted to `localStorage`.
- **Real PDF + CSV exports** — branded, multi-section, entirely client-side, no server needed.
- **Admin Users management** — change roles (admin/moderator/user), enable/disable accounts — enforced server-side via RLS, not just hidden in the UI.
- **12+ pages** already designed: Dashboard, Analytics, Reports, Orders, Products, Customers, Payments, Admin Users, Activity Log, Integrations, Messages, Settings, Help.
- **Fully responsive** — mobile drawer sidebar, touch-friendly controls, fluid grids.
- **OKLCH design tokens** — retheme the entire app by editing a handful of CSS variables.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 19 |
| Routing | TanStack Router v1 (file-based, type-safe) |
| Server state | TanStack Query v5 |
| Backend | Supabase — Postgres, Auth, Row-Level Security |
| Styling | Tailwind CSS v4 + custom OKLCH tokens |
| UI primitives | shadcn/ui (Radix) |
| Charts | Recharts |
| PDF / CSV | jsPDF + jspdf-autotable |
| Icons | Lucide React |
| Build | Vite 8 |
| Language | TypeScript |

---

## Quick Start Checklist

For anyone who just wants the short version:

```
[ ] Install Node.js 20.19+ (see .nvmrc)
[ ] Create a free Supabase project
[ ] Run BOTH files in supabase/migrations/ via the Supabase SQL Editor, in order
[ ] Copy .env.example → .env, paste your Supabase URL + anon key
[ ] npm install && npm run dev
[ ] Go to /login → Sign Up → your FIRST account becomes admin automatically
[ ] If sign-up seems to "do nothing": check your email for a confirmation link,
    or turn off "Confirm email" in Supabase (see Troubleshooting)
[ ] Replace demo data with your own tables (see Connecting Your Own Data)
[ ] Deploy — and add the SAME two env vars in your host's dashboard
```

The rest of this README explains every step in detail.

---

## Full Setup Guide

### Step 1 — Prerequisites

- **Node.js ≥ 20.19.0** (this repo pins the exact version in `.nvmrc`) — or Bun 1+
- A free **Supabase** account: [supabase.com](https://supabase.com)
- **Git** installed, and a GitHub account if you want your own repo copy

### Step 2 — Get the Code

```bash
git clone https://github.com/antheticplusstudios-lab/lumina-admin-suite.git
cd lumina-admin-suite
```

*(Or unzip the file you were sent and `cd` into the extracted folder.)*

### Step 3 — Create Your Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New Project**
2. Pick an organisation, give the project a name, set a database password (save it somewhere safe), choose a region close to your users
3. Wait ~2 minutes while Supabase provisions your database

This is **your own private database** — nobody else's data lives here, and your data never touches anyone else's Supabase project. Every buyer of this template gets a fully isolated instance.

### Step 4 — Run the Database Migrations

This creates the tables the template needs: `profiles`, `user_roles`, `activity_log`, their RLS policies, and the "first user becomes admin" trigger.

1. In your Supabase project, open **SQL Editor** → **New Query**
2. Open `supabase/migrations/20260630054532_*.sql` from this repo, copy the whole file, paste it in, click **Run**
3. Repeat for `supabase/migrations/20260630054556_*.sql` — **run it second**, it depends on the first

### Step 5 — Configure Environment Variables

Get your credentials from **Project Settings → API** in Supabase:

```bash
cp .env.example .env
```

Edit `.env`:

```
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-or-publishable-key"
```

`.env` is already in `.gitignore` — it will never be committed. **Never** put real credentials in `.env.example` or any file you commit to Git.

### Step 6 — Install & Run Locally

```bash
npm install
npm run dev
```

Open **http://localhost:3000** — you'll land on `/login`.

### Step 7 — Create Your First Account (Auto-Admin)

Click **Sign Up**, create an account. The **very first person** to sign up in a fresh Supabase project is automatically promoted to `admin` by a database trigger.

> **If nothing seems to happen after signing up:** Supabase requires email confirmation by default. Either check your inbox (and spam folder) for the confirmation link, or disable it for faster local testing — see [Troubleshooting](#troubleshooting).

### Step 8 — Managing Roles & Promoting Admins

**Only the first signup becomes admin automatically.** Everyone after that signs up as a regular `user`. There are two ways to promote someone to admin or moderator:

**Method A — From the UI (as an existing admin)**

Sign in as an admin → go to **`/users`** → find the person → change their role in the dropdown. This is enforced server-side, so non-admins cannot do this even by editing the page.

**Method B — Directly via SQL (e.g. to recover access, or promote someone without logging in as admin first)**

In Supabase → **SQL Editor**:

```sql
-- 1. Find the user's ID by their email
SELECT id, email FROM auth.users WHERE email = 'someone@example.com';

-- 2. Grant them the admin role (paste the id from step 1)
INSERT INTO public.user_roles (user_id, role)
VALUES ('paste-the-user-id-here', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Verify it worked
SELECT u.email, ur.role
FROM public.user_roles ur
JOIN auth.users u ON u.id = ur.user_id;
```

**Important — roles are per-project, not global.** If you (or a customer) spin up a second Supabase project for a different deployment, that is a completely separate database — the first signup there becomes admin independently, with no connection to any other deployment of this template.

### Step 9 — Connecting Your Own Data

As explained in [What Is This?](#what-is-this), only Auth/Users/Activity are wired to real tables out of the box. Every other page shows example data so the dashboard looks complete on day one.

**The pattern is always the same** — replace a hardcoded array with a TanStack Query hook that reads from Supabase:

```tsx
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) return <p>Loading…</p>;
  // render `orders` instead of the old mock array
}
```

**First, create the tables your business actually needs.** Example for an e-commerce store (SQL Editor):

```sql
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  total NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Don't forget RLS on any table you add:
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read" ON public.products
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can read" ON public.orders
  FOR SELECT TO authenticated USING (true);
```

A SaaS product might instead need `subscriptions`, `usage_events`, `invoices`. A booking platform might need `bookings`, `venues`, `payouts`. Design the schema around whatever the dashboard needs to show.

The mock data for each page lives in that page's file under `src/routes/_app.*.tsx` — open the file for the page you're wiring up, find the hardcoded array near the top, and replace it with a `useQuery` call like the example above.

### Step 10 — Rebranding

- **Colours, fonts, radius** — use the Theme Studio (floating palette button, bottom-right) — no code required, changes persist automatically.
- **Logo & brand name** — edit the top of `src/components/dashboard/Sidebar.tsx`.
- **Page title / favicon** — edit `index.html`.

### Step 11 — Deploying to Production

The `dist/` folder produced by `npm run build` is a fully static SPA — deploy it anywhere.

> ⚠️ **Critical step people miss:** your `.env` file is never uploaded (it's gitignored on purpose, for security). You **must** add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` as environment variables inside your hosting provider's dashboard, or the deployed site will show a **blank white page**.

| Platform | Config already included | What to do |
|---|---|---|
| **Vercel** | `vercel.json` | Import the repo → Add the 2 env vars in **Settings → Environment Variables** → Redeploy |
| **Netlify** | `netlify.toml` + `public/_redirects` | Connect the repo, or drag-and-drop `dist/` → add the 2 env vars in **Site settings → Environment variables** |
| **Cloudflare Pages** | — | Build command `npm run build`, output `dist`, add redirect rule `/* /index.html 200`, add the 2 env vars |
| **GitHub Pages** | — | Add a `404.html` that's a copy of `index.html`; set the base path if not deployed at root |
| **Self-hosted (nginx)** | — | `try_files $uri $uri/ /index.html;` in your server block; set env vars at build time |

---

## Project Structure

```
.
├── .env.example            # Copy to .env and fill in your values
├── .nvmrc                  # Node version pin (20.19.0)
├── vercel.json             # Vercel SPA rewrite + cache headers
├── netlify.toml            # Netlify build config + SPA redirect
├── public/_redirects       # Netlify fallback redirect file
├── supabase/migrations/    # SQL: profiles, user_roles, activity_log, RLS
├── vite.config.ts
└── src/
    ├── main.tsx             # React entry point
    ├── router.tsx            # Router factory with QueryClient
    ├── styles.css            # Tailwind v4 + OKLCH design tokens
    ├── context/
    │   ├── AuthContext.tsx   # Auth state, sign-in/up/out, roles, disabled-check
    │   └── ThemeContext.tsx  # Live theme customisation
    ├── components/dashboard/ # Sidebar, Topbar, StatCard, ThemePanel…
    ├── integrations/supabase/
    │   ├── client.ts         # Typed Supabase client
    │   └── types.ts          # Auto-generated DB types
    ├── lib/
    │   ├── utils.ts
    │   └── exporters.ts      # downloadCSV() + exportReportPDF()
    └── routes/                # One file per page — _app.* = protected
```

---

## Routes

| Route | Auth | Description |
|---|---|---|
| `/login` | public | Sign in & sign up |
| `/` | required | Dashboard — KPIs, revenue chart, recent orders |
| `/analytics` | required | Sessions, goals, device + country breakdown |
| `/reports` | required | PDF + CSV exports with period switcher |
| `/orders` | required | Data table with filters, row actions |
| `/products` | required | Inventory CRUD with modal forms |
| `/customers` | required | Customer cards with tier badges |
| `/payments` | required | Balance overview and payouts |
| `/users` | required (admin to edit) | Role + enable/disable account management |
| `/activity` | required | Workspace audit log |
| `/integrations` | required | Connect Stripe / Slack / GA / Zapier / … |
| `/messages` | required | Inbox with live thread switching |
| `/settings` | required | Profile + notifications + security |
| `/help` | required | FAQ, docs links, contact channels |

---

## Authentication & Roles

- **First user wins** — the first account created in a Supabase project is automatically inserted into `user_roles` as `admin`. Every subsequent sign-up is `user`.
- **Three roles** — `admin`, `moderator`, `user`, stored in a **separate** `user_roles` table (never on the profile itself) to prevent privilege escalation.
- **Server-side enforcement** — a `has_role()` `SECURITY DEFINER` function backs every RLS policy, so role checks can't be bypassed from the client.
- **Account disable** — admins can flip `profiles.is_disabled`; sign-in is blocked immediately for disabled users, with a clear error message.
- **Per-project isolation** — every Supabase project is a completely separate database. Two different deployments of this template (yours and a customer's, or two different customers') never share users, roles, or data.

---

## Customisation

### Theme Studio
Click the floating palette button (bottom-right of any dashboard page): primary/accent colour, heading/body font (8 options), and corner radius — all instant, all persisted.

### Adding a new page
```tsx
// src/routes/_app.<name>.tsx
import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/_app/<name>")({ component: MyPage });
function MyPage() { return <div>Hello</div>; }
```
Add a nav entry in `Sidebar.tsx`. The `_app` prefix means it automatically inherits the protected layout (sidebar, topbar, auth guard).

### Charts
Recharts colours read from CSS variables (`oklch(var(--primary))`, `--chart-1`…`--chart-5`), so they follow the active theme automatically.

### PDF & CSV exports
```ts
import { downloadCSV, exportReportPDF } from "@/lib/exporters";

downloadCSV("orders.csv", orders);
exportReportPDF({
  title: "Q4 Performance",
  sections: [{ title: "Summary", summary: "Revenue up 24% YoY…" }],
});
```

### Regenerating Supabase types
After changing your database schema:
```bash
npx supabase gen types typescript --project-id <your-project-ref> > src/integrations/supabase/types.ts
```

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Deployed site shows a **blank white page** | Missing env vars on the host | Add `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` in your hosting provider's dashboard, then redeploy |
| `/users` shows **"0 users" / "No users match your search"** | Migrations weren't run, or nobody has signed up in this project yet | Re-check Step 4, then sign up at `/login` |
| Signed up but **nothing happens** | Supabase's default "Confirm email" setting is on | Check your inbox/spam for the confirmation link, or in Supabase go to **Authentication → Sign In / Providers → Email** and turn off **Confirm email** for faster local testing (leave it on for real production use) |
| **"You are viewing as a non-admin"** on `/users` | You weren't the first person to sign up in this project | Promote yourself with the SQL in [Step 8, Method B](#step-8--managing-roles--promoting-admins) |
| `npm install` or build fails | Node version too old | Install Node ≥ 20.19.0 (see `.nvmrc`) |
| `git push` asks for a password and rejects it | GitHub no longer accepts account passwords over HTTPS | Generate a Personal Access Token at github.com/settings/tokens and use it as the password |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint check |
| `npm run format` | Prettier format |
| `npm run typecheck` | TypeScript check (no emit) |

---

## Browser Support

Modern Chromium, Firefox 110+, Safari 16+ (uses OKLCH colours and CSS `color-mix()`, supported in all evergreen browsers since 2023).

---

## Licence

See [LICENSE.md](./LICENSE.md). Your purchase grants a perpetual licence for unlimited personal and client projects. Redistributing or reselling the template source itself is not permitted.

© 2026 AntheticPlus Studios. All rights reserved.
