# AYURE

## Current evidence snapshot — 2026-12-20

**Application-code commit audited:** `17fa0077c15bc631932fb704f298ac47942b8344`. This README status addition is documentation-only.

The exact-main `verify` workflow passed. It proves the tested source/build/browser contracts, not the production D1 canary. The repository itself states that the real Join submission and matching record in `ayure-prod` are still required before the production persistence path is complete. Seed catalog entries remain examples, not real marketplace inventory, customers, ratings, revenue or partnerships. Do not claim a live marketplace or completed Join persistence without that canary evidence.


AYURE is an intent-first property network: one place to discover properties, professionals, services, businesses, and opportunities around what a user is trying to make happen.

## Product spine

`Intent → Search → Match → Evidence → Connection → Action → Outcome proof`

The user-facing design source of truth is the approved warm cream + orange↔green ombré destination UI. The backend source of truth is the intent graph and proof-state model.

## V10 backend slice

Current source implements:

- natural-language + explicit intent parsing
- intent-aware matching across multiple entity types
- visible match reasons instead of a mystery score
- privacy-safe intent fingerprints and a bounded continuity cookie
- proof states: `example`, `projected`, `reported`, `verified`
- Cloudflare D1 persistence for founding-network Join submissions through the `AYURE_DB` Worker binding
- prepared D1 statements and bounded server-side validation
- a credential-free application database boundary: no database password or URL ships with AYURE
- responsive desktop/mobile UI
- Playwright verification for search, join state, and mobile overflow

The checked-in catalog is **example data only**. It is deliberately labeled Example in the interface and must not be presented as real marketplace inventory, customers, ratings, revenue, or partnerships.

The historical Supabase migration under `supabase/migrations/` is retained as schema history only. AYURE's active Join runtime does not depend on Supabase.

## Local setup

```bash
npm install
npm run dev
```

Regular `next dev` intentionally has no production D1 binding. The Join API therefore reports `backend_not_configured` locally unless the app is run through a Cloudflare/OpenNext preview with an `AYURE_DB` binding.

## Cloudflare runtime

AYURE targets Cloudflare Workers through OpenNext while it remains on Next.js 15.

```bash
npm run cf:preview
npm run cf:deploy
```

`npm run build` is the OpenNext Worker build (it runs `next build` through `build:next`, set as `buildCommand` in `open-next.config.ts`). Cloudflare Workers Builds can therefore use build command `npm run build` and deploy command `npx wrangler deploy` unchanged. `.node-version` pins Node 22 for Workers Builds.

The Worker configuration is `wrangler.jsonc`. Production persistence uses a D1 database named `ayure-prod` with binding name `AYURE_DB`.

Create the D1 database once from an authenticated Cloudflare environment:

```bash
npm run cf:d1:create
```

Wrangler returns the database ID and can add the binding configuration. The production binding must resolve to:

```text
binding: AYURE_DB
database: ayure-prod
```

Then apply the checked-in D1 migrations:

```bash
npm run cf:d1:migrate
```

D1 migrations live under `migrations/`. The Join-only v0 schema stores the opaque receipt as the primary external handle and enforces AYURE's role, status, and input-length invariants in the database.

There is no `DATABASE_URL`, database password, service-role key, or TLS secret in AYURE's application environment. D1 access is granted through the Worker binding capability.

## Verification

Application gate:

```bash
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Cloudflare runtime gate after D1 creation:

```bash
npm run cf:preview
```

The production canary is not complete until a real Join submission returns an opaque receipt and the corresponding record is verified in `ayure-prod` without reading unrelated lead PII.

GitHub Actions runs typecheck, the production Next.js build, and Playwright on `main`. Cloudflare resource creation and production D1 migration are intentionally separate control-plane actions.

## Truth rules

1. No fake marketplace scale.
2. No dead CTA masquerading as functionality.
3. No outcome number without an explicit evidence state.
4. Anonymous continuity cookies store only a deterministic fingerprint, not the raw query or email.
5. Search can be useful before AYURE has marketplace liquidity, but example catalog results remain visibly labeled.
6. Public inventory comes from published records, not fabricated seed data.
7. Persistence is an AYURE contract; Cloudflare D1 is the current storage adapter, not the product identity.
8. D1 does not provide PostgreSQL RLS semantics; authorization stays in AYURE's application/query boundary.

## Current fingerprint

- authoritative repo: `jussray/Ayure-`
- branch: `main`
- product architecture: `AYURE Backend V10`
- active Join persistence: Cloudflare D1 via `AYURE_DB`
- runtime target: Cloudflare Workers via OpenNext
- visual canon: cream + orange↔green ombré, editorial property imagery, deep green structure
- first wedge: property/STR professionals + people seeking properties, operators, transformation, investment paths, or services


## Stay referral readiness (not yet a partnership)

The `#stays` section uses AYURE's existing operator Join flow.
Booking.com and Airbnb are **possible distribution channels**, not confirmed
AYURE partners. No booking inventory, rates, availability, or direct booking
service is imported. Affiliate links are disabled by default.

Only after an independently confirmed provider approval and a review of its
link-use terms, set **both** fields in the Workers build environment:

- `NEXT_PUBLIC_AYURE_BOOKING_APPROVED=true` with
  `NEXT_PUBLIC_AYURE_BOOKING_LINK=https://www.booking.com/...`
- `NEXT_PUBLIC_AYURE_AIRBNB_APPROVED=true` with
  `NEXT_PUBLIC_AYURE_AIRBNB_LINK=https://www.airbnb.com/...`

The URL guard requires HTTPS with an exact provider hostname and no
embedded credentials. Affiliate-network redirectors are not silently allowed;
review their exact hostname with the agreement before extending the allowlist.
A deployment flag is an activation control, **not proof** of partnership.
Links are explicitly disclosed and use `rel="sponsored noopener noreferrer"`.


## Shared stay adapter boundary

The stay-adapters module now provides typed, provider-neutral connection results.
POST /api/stays/connections validates location, optional dates and guest count.
It deliberately does not request, import, or claim live inventory, reservations
or commissions. Each channel declares its actual connection status and labels
availability, reservations and outcome as unverified/not performed.

The existing Stays UI is now backed by this contract. Provider URLs remain
disabled unless explicitly approved and reviewed under the original PR gate.
A genuine Booking.com Demand API integration requires managed affiliate access;
an Airbnb API integration requires separate software partner authorization.
