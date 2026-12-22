---
'@goldenhippo/builder-funnel-schemas': minor
---

Add `tracking.wingify.enabled` to the funnel-page model.

A per-page switch for Wingify, default off. It is one of two gates: the brand's deployment also has to carry a Wingify account id, which lives in that deployment's env and is never exposed to an author. Neither gate does anything on its own.

This space is shared across brands, so the field appears on every brand's funnel pages as soon as the model is synced. That is harmless while a brand has no account id configured — but a brand that sets one later will immediately enrol every page already ticked, so audit the flag before turning a new brand on.
