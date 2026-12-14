---
'@goldenhippo/builder-cart-plugin': minor
'@goldenhippo/builder-cart-schemas': patch
---

Offer Config: manage split tests between offer flow variants. Flows under test render as a group with per-variant traffic weights, expandable step strips, and Start/Pause/Resume/End actions; "Start split test" creates a draft around any flow. Variants edit steps and step target only (targeting, priority and audience stay shared), and a running test is read-only until paused. Variants can now explicitly clear a field with `null`.
