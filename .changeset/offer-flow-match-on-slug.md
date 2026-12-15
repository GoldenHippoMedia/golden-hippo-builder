---
'@goldenhippo/builder-cart-schemas': patch
---

Offer flow conditions now match purchased products on the product family slug. Builder product entries are synced from production, so `gh.productionId` holds the production Salesforce id in every environment and never equals a UAT order's family id; the slug is the same everywhere. `PurchasedLineItem` gains an optional `familySlug`. A line or condition product without a slug no longer matches, and bundle entries never match a family line. `familyId` is still used to count distinct matched families.
