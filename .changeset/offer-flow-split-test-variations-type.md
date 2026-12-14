---
'@goldenhippo/builder-cart-schemas': patch
---

Fix the split test utils rejecting a fetched `BuilderOfferFlowContent`: `SplitTestEntry.variations` now accepts Builder's own variations type (values may be `undefined`), so strictly typed callers such as the commerce service compile without casts. Variations whose value is `undefined` are ignored.
