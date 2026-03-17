# Architectural Decision Record — Waitlist Tool MVP

> Status: LOCKED v1.0 | Sprint: 5 Days | Date: March 2026

---

## ADR-001: Framework — Next.js 14 App Router

**Decision:** Use Next.js 14 with the App Router (not Pages Router).

**Rationale:**
- File-based routing maps directly to the screen architecture in the PRD (/w/[slug], /dashboard, /login, /create)
- Server Components allow fetching Supabase data without client-side waterfalls
- API Routes (`/app/api/`) keep backend logic in the same repo — no separate API server needed
- App Router middleware handles session refresh on every request (required for Supabase SSR auth)

**Consequences:**
- All data-fetching pages are Server Components by default; client interactivity (forms, copy button) requires `'use client'` directive
- Supabase client split into `client.ts` (browser) and `server.ts` (server/middleware) to respect rendering context

---

## ADR-002: Database — Supabase (managed PostgreSQL)

**Decision:** Use Supabase as the database and auth provider.

**Rationale:**
- Provides PostgreSQL with row-level security (RLS) — required to isolate founder data without application-layer checks
- Built-in Auth (email/password + JWT) eliminates Clerk or custom auth implementation
- Free tier is sufficient for localhost sprint and early production use
- Real-time subscriptions available if dashboard auto-refresh is added in v2

**Consequences:**
- All DB interactions go through `@supabase/supabase-js` — no Prisma or Drizzle ORM added
- `SUPABASE_SERVICE_ROLE_KEY` is used server-side only for operations that bypass RLS (e.g., writing notifications)
- RLS policies must be written before any UI is built (Task 4) to prevent data leaks

---

## ADR-003: Auth Strategy — Supabase Auth with SSR cookies

**Decision:** Use `@supabase/ssr` for session management via HTTP-only cookies, not localStorage.

**Rationale:**
- `@supabase/auth-helpers-nextjs` (deprecated) replaced by `@supabase/ssr` as of 2024
- Cookie-based sessions work with Server Components and middleware without exposing tokens to JavaScript
- Middleware (`middleware.ts`) refreshes the session on every request — prevents stale JWT issues

**Consequences:**
- `createBrowserClient` used in client components; `createServerClient` used in server components and API routes
- Password reset flow uses Supabase magic link — no custom reset UI for MVP

---

## ADR-004: UI — shadcn/ui + Tailwind CSS

**Decision:** Use shadcn/ui component library with Tailwind CSS for all UI.

**Rationale:**
- Components are copied into the repo (`/components/ui/`) — no runtime dependency, full control
- Accessible by default (Radix UI primitives under the hood)
- No custom CSS needed for a professional-looking UI within the 5-day sprint budget
- Tailwind is already bundled with `create-next-app`

**Consequences:**
- New components added via `npx shadcn@latest add <component>` — not npm install
- Toast notifications use `sonner` (shadcn default in v4) instead of the deprecated `toast` component
- `components/ui/` is gitignored by shadcn convention — committed here for transparency

---

## ADR-005: Slug Generation Strategy

**Decision:** Generate slugs as `<slugified-name>-<6-char-random-suffix>`.

**Rationale:**
- Name-only slugs collide on popular product names (e.g., "my-app")
- A 6-char alphanumeric suffix (from `nanoid`) gives 2.1 billion combinations — collision probability negligible
- Suffix is always appended (not only on collision) — keeps logic simple and deterministic

**Consequences:**
- Slugs are not human-memorable, but the product's primary share mechanism is the full URL — readability is secondary
- `slug` column has a unique index; duplicate-on-insert error is treated as an application bug (not a retry scenario)

---

## ADR-006: Referral Code Generation

**Decision:** Generate `referral_code` as an 8-character alphanumeric string using `nanoid`.

**Rationale:**
- UUID is too long for a URL parameter (36 chars); 8 chars of nanoid gives ~281 trillion combinations — sufficient for MVP scale
- `nanoid` is already a transitive dependency of Next.js — no additional package needed
- Referral URL format: `[base_url]/w/[slug]?ref=[referral_code]`

**Consequences:**
- `referral_code` column has a unique index — collision triggers a retry (generate new code, re-insert)
- Invalid/tampered `ref` params silently fall back to organic signup — no error shown to visitor

---

## ADR-007: Referral Position Logic

**Decision:** 1 position up per successful referral. Position floor is 1. Updates run in a Postgres transaction.

**Rationale:**
- Simple, transparent, and easy to explain to subscribers
- Agreed with client per Section 9 Open Question resolution
- Transaction + row-level lock on subscriber record prevents race conditions on concurrent signups

**Consequences:**
- Position recalculation is a `UPDATE subscribers SET position = GREATEST(1, position - 1) WHERE id = referrer_id` inside a transaction
- No weighted referral multipliers in v1

---

## ADR-008: Email Notifications — console.log stub

**Decision:** Notification service logs to `console.log` on localhost. Resend integration is documented but not wired.

**Rationale:**
- Agreed with client per Section 9 Open Question resolution
- No external API key required for localhost sprint target
- `STUB` comment prominently placed in `/lib/notifications.ts` to prevent confusion

**Consequences:**
- `notifications` table is still written on every signup for audit trail
- `sent_at` remains `null` in stub mode
- Switching to Resend requires: install `resend`, add `RESEND_API_KEY` to `.env.local`, replace console.log call — estimated 30 minutes of work

---

## ADR-009: Folder Structure

```
/app
  /api
    /waitlists
      /[slug]
        /subscribe       POST — create subscriber + referral
      route.ts           POST — create waitlist
    /dashboard           GET  — founder dashboard data
    /auth
      /signup            POST — founder account creation
      /login             POST — founder login
      /logout            POST — invalidate session
  /w/[slug]             Public waitlist landing page
  /dashboard            Founder dashboard (auth-gated)
  /login                Auth screen
  /signup               Auth screen
  /create               Create waitlist form (auth-gated)
/components
  /ui                   shadcn/ui components (copied into repo)
/lib
  /supabase
    client.ts           Browser Supabase client
    server.ts           Server Component Supabase client
    middleware.ts       Session refresh utility
    types.ts            DB type definitions (keep in sync with schema)
/supabase
  /migrations           SQL migration files (applied via Supabase CLI or dashboard)
middleware.ts           Next.js middleware — session refresh on all routes
.env.local.example      All required env vars (no real values)
```

---

## ADR-010: What is explicitly OUT of scope for v1

| Feature | Decision |
|---|---|
| Custom domains | v2 |
| Email drip sequences | v2 — console.log stub only |
| Multiple waitlists per founder | v2 |
| Public subscriber count on landing page | No — avoids empty-state embarrassment |
| Stripe / payments | Not integrated — comments only |
| Analytics charts | v2 |
| Subscriber delete / export | No — read-only dashboard |
| Admin panel | v3/never |
| A/B testing | v3/never |

---

## Open Questions — Resolved

| Question | Resolution |
|---|---|
| Email stub or real provider? | console.log stub. Resend documented in code comments. |
| Referral position weighting? | 1 position per referral. Floor = 1. |
| Show public subscriber count? | No. |
| Signups after launch date? | Waitlist stays open. No auto-close. |
| Delete/export subscribers? | No. Read-only dashboard only. |
