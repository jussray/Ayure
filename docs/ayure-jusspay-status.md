# AYURE ↔ JussPay state integration (5W1H)

- **Who:** AYURE public visitors and Juss & Co founder release reviewers. No customer/founder identity is forwarded.
- **What:** A read-only server-to-server source identity probe, exposed at `GET /api/integrations/jusspay`.
- **Where:** AYURE's Next.js/OpenNext API; the only provider target is `https://jusspay.jussco.company/v1/version`.
- **When:** Introduced 2026-12-13. Source and CI are separate from production deployment.
- **Why:** The JussPay version endpoint currently shows a Cloudflare Access page to anonymous browsers. This cannot establish payment-readiness.
- **How:** Fixed-host GET, three-second timeout, no cookies/user headers, no redirects, JSON service/SHA validation, no caching or arbitrary URLs. Only `sourceStatus: version_observed` is possible with a valid response; otherwise `unverified`.

## Non-authorizing boundary

Even `version_observed` confirms only the public JussPay version response shape, **not** payment readiness, Stripe account, checkout, subscription, entitlement, identity binding, or purchase. `ayureCheckout: not_connected` and `ayurePaymentsEnabled: false` are immutable. No billing API or Stripe credentials are used.

## Verification

`node --test tests/jusspay-probe.test.mjs` covers successful source readback, Access HTML, forged/mismatched JSON, network failure and non-authorizing status. The existing GitHub `verify` workflow runs these tests and Playwright, including the API-level contract in `tests/jusspay-bridge.spec.ts`.

## Later activation requirements

Approve an AYURE product/price and refund terms, independently verify production Cloudflare Access service-token policy, bind authenticated identities to JussPay's tenant-aware auth boundary, prove sandbox checkout and webhook receipt, and independently confirm exact production SHA. Nothing in this status route authorizes those steps.
