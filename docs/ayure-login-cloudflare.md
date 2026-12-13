# AYURE login alias — reviewed Cloudflare source

- **What:** Separate `ayure-login-redirect` Worker for `login.ayure.us/*`. It responds with an HTTP 302 to `https://ayure.us/join`. It does not authenticate users.
- **Who:** AYURE code ownership is `jussray/Ayure`; Cloudflare configuration is independently authenticated.
- **Where:** Dedicated Worker and proxied DNS under the AYURE Cloudflare zone, not the OpenNext application Worker.
- **When:** Production Worker and DNS route inspected on 2026-12-13.
- **Why:** The previous login alias resolved to a Cloudflare 1016 error. The public `/join` entry and Worker runtime were verified separately.
- **How:** `workers/ayure-login-redirect.mjs` is the exact source read back from the deployed Cloudflare Worker; its SHA-256 is `35f75966a60fdca5caff3e85a1735424c968838076824f764cafcd63b08867e8`. Run `node --test tests/ayure-login-redirect.test.mjs` (Node 22).
- `wrangler.login.jsonc` provides an isolated, **manual** deployment configuration. Do not replace the root `wrangler.jsonc` (it serves the Next.js app with D1).
- **Review boundary:** Staging this file on a review branch does not redeploy or verify authentication, sessions, logout, checkout, or end-to-end payments.
- **Protected release:** Merge only after branch-specific tests, native required checks, founder review, and verified release authority. Deployment must be followed by authenticated Cloudflare readback, 302 header check, and public browser smoke test. Do not auto-deploy a preview branch to production.
- **Security:** Never forward arbitrary `returnTo`, `next`, codes, or token query parameters across the alias. No real-user tracking or credentials in this Worker.
- **Rollback:** Use approved source-history rollback only after observing the current live routing and DNS. Avoid deleting routes or reverting DNS blindly.
