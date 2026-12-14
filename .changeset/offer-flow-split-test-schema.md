---
'@goldenhippo/builder-cart-schemas': minor
---

Add offer flow split test support: hidden `splitTest` field on the offer-flow model, `BuilderOfferFlowData` and split test types, and pure utils (`pickSplitTestVariant`, `applySplitTestVariant`, `getSplitTestVariants`, `isSplitTestRunning`) that deterministically assign an order to a variant and apply only the variant-controlled fields (steps, stepTarget) when a test is running.
