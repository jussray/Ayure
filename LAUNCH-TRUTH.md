# Launch truth — Ayure

Recorded 2026-12-20 by Lane 1 merge/deploy rollout. This file is the
evidence-bound launch state; update it at every deploy witness.
Stale entries are drift: merged != deployed != verified != selling.

- Repository: `jussray/Ayure`
- Main at record: `ec4979a5a2f5d74b4fabf74b7197c4c56d437f56` (fresh root read 2026-12-20)
- Open PRs at record: 0 (fresh list 2026-12-20)
- Live surface: UNKNOWN (no domain on record; wrangler.jsonc + supabase + Next app in root)
- Selling in-app: NOT VERIFIED — no payment claim is made here.
- Next gate: Bind domain, add/verify /health, deploy-witness at exact SHA. Approval-gated discovery stays gated.

## Guard
No launch, domain, health, or selling claim for this repo may cite
anything newer than a dated witness recorded in this file (exact SHA +
URL + result). A claim without that witness is an overclaim.
