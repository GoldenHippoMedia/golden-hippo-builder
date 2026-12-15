# @goldenhippo/builder-cart-plugin

## 1.1.1

### Patch Changes

- [#125](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/125) [`700a5d0`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/700a5d00cf1e011da504149f9d4f09e520d88562) - The flow simulator now matches the simulated cart to flow conditions on the product slug, following the schemas change that matches offer flow conditions on the product family slug instead of the production-only `gh.productionId`. — [@dkidwell999](https://github.com/dkidwell999)

- Updated dependencies [[`14419e5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/14419e595991d65b354ac5b2d3117470a5068b7c)]:
  - @goldenhippo/builder-cart-schemas@0.29.2

## 1.1.0

### Minor Changes

- [#119](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/119) [`fc2d092`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/fc2d092858df5636dd783ae1b989f5732aa8e859) - Offer Config: manage split tests between offer flow variants. — [@dkidwell999](https://github.com/dkidwell999)
  - Flows under test render as a group with per-variant traffic weights (sliders and inputs, "Split evenly", two-decimal weights), expandable step strips, renameable variants, and Start / Pause / Resume / End test actions. "Draft split test" turns any flow into a draft test in place; only Control is served until the test is started.
  - Variants edit steps, step target and their name only. Targeting, priority and audience stay shared, and a running test is read-only until paused. Variation copies of shared fields are refreshed whenever the control is saved.
  - The flow list can be filtered to split tests, and by test status (running, paused, draft).
  - The brand default flow is now a swap: promoting a flow demotes the old default, the only default can't be switched off, and a banner flags zero or duplicate defaults with a one-click fix.
  - Flows with no conditions that aren't the default now read "No targeting — cannot be reached" instead of "Brand default", and a test whose control can't be reached can't be started.
  - Variants can explicitly clear a field with `null`.
  - Fixed the lookback dropdown rendering underneath the steps section.

### Patch Changes

- Updated dependencies [[`fc2d092`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/fc2d092858df5636dd783ae1b989f5732aa8e859), [`08088ba`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/08088baadecfcf594607d7f2a6c06f593f34d150)]:
  - @goldenhippo/builder-cart-schemas@0.29.0

## 1.0.3

### Patch Changes

- [#112](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/112) [`c49d4cf`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c49d4cf9eb3eb2b06469464b09ac4a7aa2541166) - adds Swap Product toggle to Subscription Edit page config — [@kewinnerygoldenhippo](https://github.com/kewinnerygoldenhippo)

- Updated dependencies [[`3ccd777`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/3ccd77726976baecfe0abb916fedc8817720dea2), [`7fdd8e6`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/7fdd8e6f88a11ce371e1154e77a5c89a5a864147), [`c49d4cf`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c49d4cf9eb3eb2b06469464b09ac4a7aa2541166)]:
  - @goldenhippo/builder-cart-schemas@0.28.0

## 1.0.2

### Patch Changes

- [#108](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/108) [`1c81663`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1c81663f482b0ec8d71a6a5ef190ebaa2efa461f) - adds Skip to Main Content (ADA) toggle to brand config features (default on) — [@vbhavsargh](https://github.com/vbhavsargh)

- Updated dependencies [[`70e4c59`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/70e4c59b7e411544a152dda09653f7a685d22e69), [`8c73e67`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/8c73e6729c477df90a2d04d6d165b95cda076ec0), [`e52e9c4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/e52e9c4e6869e23a0e3ebcdd05a2a5822e63fb14), [`1c81663`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1c81663f482b0ec8d71a6a5ef190ebaa2efa461f)]:
  - @goldenhippo/builder-cart-schemas@0.27.0

## 1.0.1

### Patch Changes

- [#102](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/102) [`2ea0e80`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2ea0e809a7089d016ddd742c4772faf467a2e00f) - adds Leave A Review button field options to Order Details page config — [@vbhavsargh](https://github.com/vbhavsargh)

- Updated dependencies [[`2ea0e80`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2ea0e809a7089d016ddd742c4772faf467a2e00f), [`b3d6bf3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b3d6bf3eaf7854b1dca4a03592f689ce2dad05b9)]:
  - @goldenhippo/builder-cart-schemas@0.26.2

## 1.0.0

### Major Changes

- [#93](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/93) [`bea6d48`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bea6d48dd191925d4c7d6efcd721674de2422091) - Add post-checkout offer-flow configuration — Builder models for authoring the flows, shared rules for selecting and resolving them, and a plugin panel to build and test them. — [@dkidwell999](https://github.com/dkidwell999)

  ## Models & rules (`@goldenhippo/builder-cart-schemas`)
  - **New `offer-flow` data model** — an ordered list of steps, each pairing an `offer-template` reference with an ordered pool of offers, plus targeting `conditions`, audience exclusions, and a `stepTarget` for resiliency. The bare `upsell-template` component is renamed to `offer-template` and gains an `offerCount` field for multi-offer (N-up) layouts.
  - **Targeting** — purchased-product conditions can be narrowed by `representsQuantity` (the units the purchased SKU ships — 3 for the 3-jar SKU, not the line quantity) and `orderType` (`Subscription` / `One-time Purchase` / `Either`, default `Either`). Both are optional and match exactly; `isSubscription` is read per order line, since one order can mix subscription and one-time items. Removed the authorable `type` on step offers — upsell/downsell is a catalog property, not an authoring choice (`OfferType` stays exported for the read-only display and the API's resolved-offer response).
  - **Per-step routing** — `stepCountOnAccept` / `stepCountOnDecline` (both default `1` = next step; a jump past the last step ends the flow) set how far to advance on accept vs. decline, and `minResponses` (default `1`, ignored for single-offer templates) gates advancement on multi-offer steps by how many offers were answered (accepted OR declined), so a decline-all customer is never stuck.
  - **Shared selection + resolution**, exported from `./utils` so consumers don't reimplement the rules:
    - `selectOfferFlow(orderItems, flows)` / `doesFlowMatchOrder` / `countMatchedProducts` — matching joins a condition product's `gh.productionId` to the order line's `familyId` (exact). The flow matching the most of the order's product families wins (most specific), with `priority` only breaking ties; falls back to the brand default; active flows only.
    - `resolveOfferFlow(flow, offersById, context)` with `isOfferAllowed` / `filterOffers` (apply `excludeSubscribedProducts` and `excludePreviouslyPurchased` + lookback), and `nextResolvedStep` / `stepBranchAccepted` / `canAdvanceStep` to walk survivors — dropping any step that can no longer fill its template and skipping past dropped steps. Rules read only a minimal `FlowOffer` shape (`id` + `product.familyId`).
  - **`offer-template` editing route** — `editingUrlLogic` points at the cart app's `/builder-offer-template-editor` route (the bare `?offerTemplate` param flips that route into template mode; `?offerTemplate=<id>` renders a specific saved template for the plugin's gallery previews). **Requires the matching route in the consuming cart app.**

  ## Offer Config panel (`@goldenhippo/builder-cart-plugin`)
  - **Flow editor** — author a flow's settings, targeting, audience exclusions, and a drag-ordered step sequence (pick a template per step, build its offer pool, set accept/decline routing).
  - **Flow list built for scale** (a brand may have hundreds of flows) — each row shows a horizontal, scrollable step strip (template shape + offer pool with names, quantity, and sale/list price, with a backups divider), a targeting summary using resolved product names, audience-exclusion chips, and inline warnings for misconfigured flows. Includes a product filter and a per-row **Duplicate** action (deep-copies everything, gives the copy a unique name, opens it as a draft with its default flag forced off).
  - **"Test a cart" simulator** — build a mock cart (product + units + subscription/one-time) and see which flow would run and why, ranked by coverage. It calls the shared `selectOfferFlow`, so results match production. When a cart hits the brand default (or nothing), one click creates a targeted flow pre-filled from that cart.
  - **Searchable product combobox** for targeting and the simulator — a native `<select>` handles a large catalog badly. It filters by name and Production ID, marks products already used in the same condition as unselectable, supports arrow-key/Enter navigation, and flags a product with no Production ID as unmatchable. Product / product-group fetches raise their page budget to 500 so a large catalog is never silently truncated.
  - **Custom themed dropdown** replacing the remaining native `<select>`s, so the option list renders identically across operating systems (a native popup is drawn by the OS and can't be fully styled).
  - **Shared in-memory store** — a module-scoped MobX `CollectionStore` loads each panel's data once and survives tab switches (Offer Config, Product Config, SEO Config, Accessibility), with a guarded `ensureLoaded` and an explicit cache-busted `refresh`. Edits update the cached entry in place.

### Patch Changes

- Updated dependencies [[`bea6d48`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bea6d48dd191925d4c7d6efcd721674de2422091)]:
  - @goldenhippo/builder-cart-schemas@0.25.0

## 0.18.0

### Minor Changes

- [#92](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/92) [`827886a`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/827886a256e6303f10c0e952b1c06aa41a34c7f1) - Some UI enhancements for the product config — [@dkidwell999](https://github.com/dkidwell999)

- [#86](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/86) [`61e2586`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/61e25862512073002f01bc500def54e73d5f791a) - Adding categories to the product list admin panel — [@jnuttGH](https://github.com/jnuttGH)

- [#91](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/91) [`6542ef7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/6542ef71b25f1b42a89224fa04cf161a44ff6140) - Show product groups and hidden state in the Product Configuration list — [@jnuttGH](https://github.com/jnuttGH)

- [#90](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/90) [`29228a7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/29228a795f575d4f6ea7e5735e1c2d7a22665ab2) - adding all taxonomies to the product list item and standardizing colors — [@jnuttGH](https://github.com/jnuttGH)

### Patch Changes

- Updated dependencies [[`17fc988`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/17fc988707460737899c3580e307e19a4dd96cda), [`29228a7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/29228a795f575d4f6ea7e5735e1c2d7a22665ab2)]:
  - @goldenhippo/builder-cart-schemas@0.24.0
  - @goldenhippo/builder-ui@0.3.0

## 0.17.0

### Minor Changes

- [#83](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/83) [`919400b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/919400b1053063d4926e3738db8543cc261b3300) - Add ada config page to cart plugin, clean up logs in cart and funnel plugin — [@dkidwell999](https://github.com/dkidwell999)

## 0.16.0

### Minor Changes

- [#79](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/79) [`efe4df2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/efe4df2998e8c1695a68f81d38ac7d1d702f59e6) - Add per-user tab access control. Admins can now grant individual non-admin users access to specific plugin tabs (Hippo Config, Product Config, SEO Config) from a new "Tab Access" section on the Hippo Admin page. Grants are persisted in a new `gh-tab-access` data model and read at plugin load: non-admins only see the tabs they've been granted, while admins continue to see every tab (the Administration tab itself stays admin-only). This is a client-side visibility layer, not a security boundary. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`efe4df2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/efe4df2998e8c1695a68f81d38ac7d1d702f59e6)]:
  - @goldenhippo/builder-cart-schemas@0.23.0

## 0.15.1

### Patch Changes

- [#80](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/80) [`9a6f060`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/9a6f0606cf292dac8be74fe4610c6282ed87caa4) - patch plugin version — [@dkidwell999](https://github.com/dkidwell999)

## 0.15.0

### Minor Changes

- [#55](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/55) [`033c771`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/033c771c7635d4b32974edeb3b709ef37650c872) - Add a Product Configuration page for browsing and editing per-product CMS fields directly in the plugin. Includes a searchable product list whose thumbnail mirrors the storefront `cart-line` rendering (so poorly-cropping or transparent images are caught early), a detail editor for the display, stock/visibility, taxonomy, packaging, and emoji fields, and a live card preview that mocks the storefront product-card variants in a neutral theme to show where each setting appears. — [@dkidwell999](https://github.com/dkidwell999)

  Editing is locale-aware and per-field, mirroring the product model: content is fetched unresolved so localized fields are saved per-locale without clobbering other locales, and each localized field carries its own locale selector (non-localized fields are marked "Global"). Switching a field's locale preserves any unsaved edits to the previously selected locale. Field existence and localized flags are sourced from the product model schema (with a test guarding against drift), and each product links out to its native Builder.io content entry.

## 0.14.0

### Minor Changes

- [#73](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/73) [`eab3212`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/eab321217878a6972355a5249f4fecae6500f06a) - bump version to v0.14 — [@dkidwell999](https://github.com/dkidwell999)

## 0.13.0

### Minor Changes

- [`9fcb890`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/9fcb890962c1e8ffa07814af8fc5d41014988346) - Add `featuredIconLabels` object field to the `product` model. Optional; wraps a repeatable `featuredIconLabel` list, each item with `featuredIconImage` (file), `featuredIconTitle` (text), and `altText` (text). Used to showcase featured icons with titles on the product detail page. — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.12.0

### Minor Changes

- [`d482317`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/d482317ea25703c53ec5d590979568b8c6238c42) - add two new feature flags to configure passwordless login — [@dkidwell999](https://github.com/dkidwell999)

## 0.11.0

### Minor Changes

- [#56](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/56) [`95fe60f`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/95fe60f46f08973755225dbe0a6bd66de41af127) - Add context to the Admin Model Sync panel. A green banner lists the package-defined models that will be added by the sync (those not yet on the brand), and a yellow banner warns when a brand has models that aren't defined by this package — these unmanaged models sit outside the sync's managed set and risk being orphaned. Native Builder.io models such as `symbol` are excluded from the warning. A field-level diff also previews, per existing model, which fields the sync will add (green) or remove (red) — recursing into subfields (reported as dotted paths) and surfacing field removals before they drop the field and its stored content. — [@dkidwell999](https://github.com/dkidwell999)

## 0.10.1

### Patch Changes

- [`888768e`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/888768e9fe2f0afc21087935909606705a7ab2a8) - Bump to include latest cart schemas — [@steven-t-h](https://github.com/steven-t-h)

## 0.10.0

### Minor Changes

- [#46](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/46) [`8d1b59d`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/8d1b59d7e65171274e523f2757bbe4705294eb36) - Add a global `recommendationConfig` reference to the brand config `features` section. It points to a `recommendation-config` data model entry, letting brands select the recommendation config used to generate product recommendations site-wide. The brand-config model-sync now depends on `recommendation-config` to guarantee creation order. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`8d1b59d`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/8d1b59d7e65171274e523f2757bbe4705294eb36), [`74a3329`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/74a3329fa6a96c71a3237c987e292d576e109b97)]:
  - @goldenhippo/builder-cart-schemas@0.18.0

## 0.9.0

### Minor Changes

- [#44](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/44) [`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54) - Add `recommendationBlurb` text field to the `product` model. Optional, localized; used as a short blurb when the product is surfaced as a recommendation. — [@dkidwell999](https://github.com/dkidwell999)

- [#44](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/44) [`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54) - Add `recommendation-config` data model — a sibling of `profile-reference-rule` that defines how product recommendations are generated. Each entry in the `recommendations` list represents one recommendation slot with optional `requiredTags` and `excludedTags` (references to `product-tag`). The number of items in the list is the recommendation count. Registered in the cart plugin admin model-sync (phase 1). — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54), [`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54)]:
  - @goldenhippo/builder-cart-schemas@0.17.0

## 0.8.0

### Minor Changes

- [#42](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/42) [`5a16bc2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/5a16bc2347007963c443ba896b537ddd723f5aac) - Add `promotional-card` section model for promotional card content blocks, with `rank` (number) and `product` (proreference) fields for positioning. — [@vbhavsargh](https://github.com/vbhavsargh)

### Patch Changes

- Updated dependencies [[`5a16bc2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/5a16bc2347007963c443ba896b537ddd723f5aac)]:
  - @goldenhippo/builder-cart-schemas@0.16.0

## 0.7.0

### Minor Changes

- [#39](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/39) [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4) - Add `subscription-cancellation-panel` section model for the subscription cancellation flow. Exposes a `panelType` text field and is auto-provisioned by the cart plugin on save. — [@dkidwell999](https://github.com/dkidwell999)

- [#39](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/39) [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4) - Add `upsell-template` section model for the upsell offer page template. Auto-provisioned by the cart plugin on save. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- [#38](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/38) [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267) - Added new models to admin sync panel — [@vbhavsargh](https://github.com/vbhavsargh)

- [#39](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/39) [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4) - Remove auto-sync when setting plugin settings — [@dkidwell999](https://github.com/dkidwell999)

- Updated dependencies [[`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267), [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267), [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267), [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4), [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4)]:
  - @goldenhippo/builder-cart-schemas@0.15.0

## 0.6.0

### Minor Changes

- [#34](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/34) [`f652aa7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f652aa7fb3f9e11add533ea1f4e6d6383bf8d0d4) - Register the new profile-reference-rule model in the cart plugin model-sync and auto-provisioning flow. — [@steven-t-h](https://github.com/steven-t-h)

### Patch Changes

- Updated dependencies [[`95b5374`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/95b53743220e6e83456589dba955a326e2aa4192), [`4393201`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/4393201e3ac2ae97a8e87540d9c073bb7c4a7db3), [`f652aa7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f652aa7fb3f9e11add533ea1f4e6d6383bf8d0d4)]:
  - @goldenhippo/builder-cart-schemas@0.14.0

## 0.5.0

### Minor Changes

- [#32](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/32) [`1b2e6e4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1b2e6e45cf4c722ab9e83050b9d6dd3d294dbd16) - Add new fields to product model — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`1b2e6e4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1b2e6e45cf4c722ab9e83050b9d6dd3d294dbd16)]:
  - @goldenhippo/builder-cart-schemas@0.13.0

## 0.4.2

### Patch Changes

- [#29](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/29) [`b46249f`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b46249fe89053d5ca770f5dede876ff87a04bf63) - fix form binding for two feature flags - group cart by purchase type and enable cart freq toggle — [@dkidwell999](https://github.com/dkidwell999)

## 0.4.1

### Patch Changes

- [#26](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/26) [`b93cbbc`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b93cbbcec16d7d29dcb183c469b937d4dbad89a8) - move two new cart settings up one level in the schema — [@dkidwell999](https://github.com/dkidwell999)

- Updated dependencies [[`b93cbbc`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b93cbbcec16d7d29dcb183c469b937d4dbad89a8)]:
  - @goldenhippo/builder-cart-schemas@0.11.0

## 0.4.0

### Minor Changes

- [#24](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/24) [`870c21c`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/870c21cdfc3f25cb583562e62e8d70f5d730b391) - Adds feature flags for groupCartContentsByPurchaseType and enabledCartFrequencyToggle — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`870c21c`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/870c21cdfc3f25cb583562e62e8d70f5d730b391)]:
  - @goldenhippo/builder-cart-schemas@0.10.0

## 0.3.1

### Patch Changes

- [`91d7717`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/91d771738aad5112f9cd6ea4d5acf2f8c003c1e5) - Updated page schema — [@steven-t-h](https://github.com/steven-t-h)

## 0.3.0

### Minor Changes

- [#17](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/17) [`11d3134`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/11d31347ff6aaee1a8c63563e75a773d5108c1ed) - ### @goldenhippo/builder-cart-plugin — [@steven-t-h](https://github.com/steven-t-h)

  Complete rebuild of the cart plugin with a custom glassmorphic design system and two full-featured tabs.

  **Hippo Config tab — Brand Configuration Management:**
  - 8-tab form UI covering the entire `gh-brand-config` model schema (General, Header, Footer, Features, Support, Pages, Cookies, SEO)
  - Header sub-configs (BASIC, MEDIUM, MEGA, DMP) with full list management for links, CTAs, menus, and nested dropdown content
  - Pages sub-sections with all fields including subscription cancel reasons list with nested buttons
  - Tiptap-based rich text editor (HtmlEditor) for all 27 HTML fields across header, pages, and cookie sections
  - TagInput (Enter-to-add) for CSS class and SEO topic fields
  - ImagePicker wired to Builder.io media library via GraphQL Admin API with search, thumbnail grid, and selection
  - Reference pickers for banners (site-banner model) and product grid filter groups using `@builder.io/core:Reference` format
  - Save via Builder.io Write API with private API key (new `privateApiKey` plugin setting)
  - MobX observable store with `useLocalStore`, all section components wrapped in `observer` for proper reactivity

  **Hippo Admin tab — Admin Dashboard:**
  - Space Info: org name, user email, brand, API key (masked), private key status
  - API Connection Status: test Builder.io CDN, Hippo Commerce API (`/config` with Basic auth + X-Brand), Builder.io Write API (GraphQL Admin)
  - Plugin Settings Overview: read-only display of all settings with quick Open Settings button
  - Model Sync: all 13 models in 7 dependency phases, per-model sync with prerequisite checks, sync-all with progress feedback
  - Extracted model sync logic to shared `model-sync.ts` module with `MODEL_DEFINITIONS`, `syncAllModels`, `syncSingleModel`, `getModelStatuses`

  **Design System & Infrastructure:**
  - Custom glassmorphic CSS variable theme replacing DaisyUI — dark-first with Golden Hippo gold accent (#C8A951)
  - Sticky frosted-glass header with radial gradient background, dark/light theme toggle
  - Glass card sections, gold focus rings, custom toggle pills, pill-style tabs
  - `hippo-input`, `hippo-toggle`, `hippo-spinner` utility classes
  - Distinct gold SVG icons for Config (gear) and Admin (shield) tabs
  - `BuilderApi` service: paginated content fetch, brand config CRUD, asset listing (GraphQL Admin), model entry fetching
  - `plugin-actions.ts`: captured `triggerSettingsDialog` for use across components
  - Removed DaisyUI and `postcss-prefix-selector` from PostCSS config

  ### @goldenhippo/builder-ui

  **New design system replacing DaisyUI:**
  - Custom CSS variables scoped to `#hippo-app` with `data-theme="dark"` (default) and `data-theme="light"` variants
  - Dark theme: `#0a0e1a` base, `rgba(255,255,255,0.05)` glass, `#C8A951` gold accent
  - Light theme: `#f8f9fc` base, `rgba(0,0,0,0.02)` glass, `#B8993D` gold accent
  - Custom `hippo-input` (text/textarea/select), `hippo-toggle` (pill switch), `hippo-spinner` (loading) CSS classes
  - Base font, antialiasing, and color-scheme scoped to `#hippo-app`

  **Restyled existing components:**
  - `Section` — glassmorphic card with `backdrop-blur-sm`, increased padding (`p-8`)
  - `FormField` — updated label typography (`text-xs font-semibold tracking-wide`), increased label-to-input spacing (`space-y-2.5`)
  - `EmptyState` — dashed border glass card with accent action button
  - `LoadingSection` — custom CSS spinner replacing DaisyUI loading classes, simplified props to `message` and `size`
  - `PageHeader` — updated to `text-xl font-bold tracking-tight`
  - `StatusBadge` — new typed interface (`status: 'success' | 'warning' | 'error' | 'info' | 'neutral'`, `label: string`) with CSS variable-based color mapping

  **New components:**
  - `HtmlEditor` — Tiptap-based rich text editor with bold/italic/underline/link toolbar, glassmorphic styling with gold accent active states, inline link styling for visibility, `value`/`onChange` controlled interface
  - `TagInput` — Enter-to-add tag management with gold-accented badge display, click-to-remove (X button), backspace-to-delete-last, duplicate prevention, `value: string[]`/`onChange` interface
  - `ImagePicker` — Fixed-size thumbnail tiles (w-40 h-32) with hover overlay (Change/Remove buttons), empty state with dashed border and gold plus icon, media library modal with search filter/thumbnail grid/selection highlight/loading/error states, `fetchAssets` prop for API integration, `MediaAsset` type export

  **New dependencies:** `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-link`, `@tiptap/extension-placeholder`, `@tiptap/pm`

  ### @goldenhippo/builder-cart-schemas
  - Export all brand config enums from `brand-config/sections` through the barrel chain (`brand-config/index.ts` → `data/index.ts` → package root `index.ts`):
    - `HeaderType` (BASIC, MEDIUM, MEGA, LINKLESS, NONE, DMP)
    - `FooterType` (BASIC, MEGA, NONE)
    - `BasicHeaderCTAType` (primary, secondary, outline, link)
    - `MediumHeaderDropdownType` (search, links, accountLinks, html, timedHtml)
    - `MediumHeaderDesktopContentType` (links, logo, accountLinks, cartCount, html)
    - `ProductGridFilterType` (Dropdown, Stacked List)
    - `ProductLinkPrefix` (/p, /product)
    - `SubscriptionCancelReasons` (DoNotLike, NotWorking, NoBenefits, etc.)
    - `SubscriptionCancelButtonType` (link, update, keep, continue, cancel)

  ### @goldenhippo/builder-funnel-plugin
  - Removed DaisyUI plugin and `postcss-prefix-selector` from PostCSS config to match the new design system approach (compile-only change — funnel plugin UI rebuild is a separate project)

  ### @goldenhippo/builder-shared-schemas
  - No direct changes — version bumped as part of the linked schema versioning group to stay in sync with builder-cart-schemas

  ### @goldenhippo/builder-types
  - No direct changes — version bumped as part of the linked schema versioning group to stay in sync with builder-cart-schemas

### Patch Changes

- Updated dependencies [[`11d3134`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/11d31347ff6aaee1a8c63563e75a773d5108c1ed)]:
  - @goldenhippo/builder-cart-schemas@0.9.0
  - @goldenhippo/builder-ui@0.2.0

## 0.2.0

### Minor Changes

- [`5dc4aa7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/5dc4aa74d29cf19875ff1aaa1e66beccf7155f6d) - Bump plugin versions to align with schema package updates (0.8.0). — [@steven-t-h](https://github.com/steven-t-h)

  builder-cart-plugin:
  - Move default-website-section creation earlier in model provisioning (Phase 3) so product group and page models can reference it
  - Wire `sectionModelId` through to productGroupModel and pageModel

  builder-funnel-plugin:
  - Depends on updated funnel-schemas
