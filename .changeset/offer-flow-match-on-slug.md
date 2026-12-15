---
'@goldenhippo/builder-cart-schemas': patch
---

Offer flow conditions now match purchased products on the product family slug. Builder product entries are synced from production, so `gh.productionId` holds the production Salesforce id in every environment and never equals a UAT order's family id. `PurchasedLineItem` gains an optional `familySlug`; when both it and the condition product's `gh.slug` are present the slug decides, otherwise matching falls back to `productionId` vs `familyId` as before. Bundle entries still match by id only.
