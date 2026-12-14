---
'@goldenhippo/builder-cart-plugin': minor
'@goldenhippo/builder-cart-schemas': patch
---

Offer Config: manage split tests between offer flow variants.

- Flows under test render as a group with per-variant traffic weights (sliders and inputs, "Split evenly", two-decimal weights), expandable step strips, renameable variants, and Start / Pause / Resume / End test actions. "Draft split test" turns any flow into a draft test in place; only Control is served until the test is started.
- Variants edit steps, step target and their name only. Targeting, priority and audience stay shared, and a running test is read-only until paused. Variation copies of shared fields are refreshed whenever the control is saved.
- The flow list can be filtered to split tests, and by test status (running, paused, draft).
- The brand default flow is now a swap: promoting a flow demotes the old default, the only default can't be switched off, and a banner flags zero or duplicate defaults with a one-click fix.
- Flows with no conditions that aren't the default now read "No targeting — cannot be reached" instead of "Brand default", and a test whose control can't be reached can't be started.
- Variants can explicitly clear a field with `null`.
- Fixed the lookback dropdown rendering underneath the steps section.
