# @goldenhippo/builder-cart-schemas

## 0.29.2

### Patch Changes

- [#123](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/123) [`14419e5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/14419e595991d65b354ac5b2d3117470a5068b7c) - Offer flow conditions now match purchased products on the product family slug. Builder product entries are synced from production, so `gh.productionId` holds the production Salesforce id in every environment and never equals a UAT order's family id; the slug is the same everywhere. `PurchasedLineItem` gains an optional `familySlug`. A line or condition product without a slug no longer matches, and bundle entries never match a family line. `familyId` is still used to count distinct matched families. — [@dkidwell999](https://github.com/dkidwell999)

## 0.29.1

### Patch Changes

- [#121](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/121) [`b0bfddc`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b0bfddc3e2e24f72af5e6aa7528dacf5116006b6) - Fix the split test utils rejecting a fetched `BuilderOfferFlowContent`: `SplitTestEntry.variations` now accepts Builder's own variations type (values may be `undefined`), so strictly typed callers such as the commerce service compile without casts. Variations whose value is `undefined` are ignored. — [@dkidwell999](https://github.com/dkidwell999)

## 0.29.0

### Minor Changes

- [#119](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/119) [`08088ba`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/08088baadecfcf594607d7f2a6c06f593f34d150) - Add offer flow split test support: hidden `splitTest` field on the offer-flow model, `BuilderOfferFlowData` and split test types, and pure utils (`pickSplitTestVariant`, `applySplitTestVariant`, `getSplitTestVariants`, `isSplitTestRunning`) that deterministically assign an order to a variant and apply only the variant-controlled fields (steps, stepTarget) when a test is running. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- [#119](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/119) [`fc2d092`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/fc2d092858df5636dd783ae1b989f5732aa8e859) - Offer Config: manage split tests between offer flow variants. — [@dkidwell999](https://github.com/dkidwell999)
  - Flows under test render as a group with per-variant traffic weights (sliders and inputs, "Split evenly", two-decimal weights), expandable step strips, renameable variants, and Start / Pause / Resume / End test actions. "Draft split test" turns any flow into a draft test in place; only Control is served until the test is started.
  - Variants edit steps, step target and their name only. Targeting, priority and audience stay shared, and a running test is read-only until paused. Variation copies of shared fields are refreshed whenever the control is saved.
  - The flow list can be filtered to split tests, and by test status (running, paused, draft).
  - The brand default flow is now a swap: promoting a flow demotes the old default, the only default can't be switched off, and a banner flags zero or duplicate defaults with a one-click fix.
  - Flows with no conditions that aren't the default now read "No targeting — cannot be reached" instead of "Brand default", and a test whose control can't be reached can't be started.
  - Variants can explicitly clear a field with `null`.
  - Fixed the lookback dropdown rendering underneath the steps section.

## 0.28.0

### Minor Changes

- [#114](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/114) [`7fdd8e6`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/7fdd8e6f88a11ce371e1154e77a5c89a5a864147) - adds the `offerFlowsEnabled` feature flag to brand config, which switches post-purchase offers from the traditional upsell list to Offer Flows — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- [#113](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/113) [`3ccd777`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/3ccd77726976baecfe0abb916fedc8817720dea2) - adds BHMD offer selector and PDP slider fields to the Page model (standard offer label, mobile best value image, below slider/description content, hover zoom, slider arrows, seal image/position, slide thumbnails) and the cart page coupon banner section type — [@kewinnerygoldenhippo](https://github.com/kewinnerygoldenhippo)

- [#112](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/112) [`c49d4cf`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c49d4cf9eb3eb2b06469464b09ac4a7aa2541166) - adds Swap Product toggle to Subscription Edit page config — [@kewinnerygoldenhippo](https://github.com/kewinnerygoldenhippo)

## 0.27.0

### Minor Changes

- [#106](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/106) [`70e4c59`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/70e4c59b7e411544a152dda09653f7a685d22e69) - Add `phoneNumber` config (`required`, `placeholderText`) to the checkout page brand config — [@vbhavsargh](https://github.com/vbhavsargh)

- [#107](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/107) [`e52e9c4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/e52e9c4e6869e23a0e3ebcdd05a2a5822e63fb14) - PDP slides: add optional `product` reference to each slide and remove `slideThumbs` (thumbnails are now derived from the slide images) — [@vbhavsargh](https://github.com/vbhavsargh)

### Patch Changes

- [#105](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/105) [`8c73e67`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/8c73e6729c477df90a2d04d6d165b95cda076ec0) - Fix Page model PDP config defaults: offer selector toggles and labels used `{ Default: ... }` locale-map defaults without being localized, which stored raw objects and crashed Builder's HTML editor (`html.includes is not a function`). These fields are now `localized: true` with `@builder.io/core:LocalizedValue` defaults. — [@vbhavsargh](https://github.com/vbhavsargh)

- [#108](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/108) [`1c81663`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1c81663f482b0ec8d71a6a5ef190ebaa2efa461f) - adds Skip to Main Content (ADA) toggle to brand config features (default on) — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.26.2

### Patch Changes

- [#102](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/102) [`2ea0e80`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2ea0e809a7089d016ddd742c4772faf467a2e00f) - adds Leave A Review button field options to Order Details page config — [@vbhavsargh](https://github.com/vbhavsargh)

- [#101](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/101) [`b3d6bf3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b3d6bf3eaf7854b1dca4a03592f689ce2dad05b9) - add color picker field for "flavor colors" on Product Group config — [@vbhavsargh](https://github.com/vbhavsargh)

- Updated dependencies [[`310a92b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/310a92b5a4b39ced882480f5f38c9be932e90eb7)]:
  - @goldenhippo/builder-shared-schemas@0.26.2

## 0.26.1

### Patch Changes

- [#100](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/100) [`afea0d8`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/afea0d812fdcaa0cd3a051b82206c4d8f6da993d) - Add `hideReviewSchemaBelowStars` field to the brand config SEO section. — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.26.0

### Minor Changes

- [#99](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/99) [`1acd0d9`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1acd0d94a89fa059721f70af195e43e723965ab3) - **Breaking:** remove `subscriptionUpgradeModuleEnabled` from the cart page config in brand-config — replaced by the dedicated `cartLineSubscriptionOfferContent` sectionType on `default-website-section`. — [@vbhavsargh](https://github.com/vbhavsargh)

- [#96](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/96) [`12edc8b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/12edc8bd3d34aa6d127bb07276195532c5fcd4d5) - added new out of stock labels to Page model in Offer Selector object. This is to support one-click add to waitlist feature for logged in customers. — [@vbhavsargh](https://github.com/vbhavsargh)

### Patch Changes

- [#97](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/97) [`c836889`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c836889c8c5fbea2af703ae84fae1622428aae04) - removed Review Confirmation object from PDP and moved it to Yotpo Product Review component as the requirements for Gundry MD grew to be outside of PDP. — [@vbhavsargh](https://github.com/vbhavsargh)

- [#98](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/98) [`0a32354`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/0a3235431feddba2add3612cb617ea4dfe04eb9d) - add back missing - `subscriptionManagementBottomContent` - sectionType to default-website-section model — [@vbhavsargh](https://github.com/vbhavsargh)

- [#99](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/99) [`ad1da34`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/ad1da346f14d5d6776d44d82785cde4b21cd2024) - add new sectionType: `cartLineSubscriptionOfferContent` to default-website-section model — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.25.0

### Minor Changes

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

## 0.24.0

### Minor Changes

- [#85](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/85) [`17fc988`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/17fc988707460737899c3580e307e19a4dd96cda) - Add `reviewConfirmation` object (title, message) to the PDP configuration on the page model to override the Yotpo review confirmation popup — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.23.0

### Minor Changes

- [#79](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/79) [`efe4df2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/efe4df2998e8c1695a68f81d38ac7d1d702f59e6) - Add per-user tab access control. Admins can now grant individual non-admin users access to specific plugin tabs (Hippo Config, Product Config, SEO Config) from a new "Tab Access" section on the Hippo Admin page. Grants are persisted in a new `gh-tab-access` data model and read at plugin load: non-admins only see the tabs they've been granted, while admins continue to see every tab (the Administration tab itself stays admin-only). This is a client-side visibility layer, not a security boundary. — [@dkidwell999](https://github.com/dkidwell999)

## 0.22.2

### Patch Changes

- [#68](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/68) [`f586da4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f586da45d485501291d2b7504cd63ca483774827) - Add `disableZoom` field to PDP config — [@vbhavsargh](https://github.com/vbhavsargh)

- Updated dependencies [[`792032b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/792032b056bf78d62ab41199c0adc62f371f1d2b)]:
  - @goldenhippo/builder-shared-schemas@0.22.2

## 0.22.1

### Patch Changes

- [#63](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/63) [`05baf1c`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/05baf1c329235c14270c64916685ba1fb4750ef1) - replace deprecated subscription toggle with two new clearer fields on the page model — [@dkidwell999](https://github.com/dkidwell999)

## 0.21.0

### Minor Changes

- [#57](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/57) [`5013c90`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/5013c90e5b60bfab525c380e958d72c8440475dd) - Adding canonical URL to the Cart Page model — [@jnuttGH](https://github.com/jnuttGH)

## 0.20.0

### Minor Changes

- [#59](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/59) [`f4ec487`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f4ec487fb9a78641cfb66ae23632d61c7a6f9b12) - Add passwordless login feature flags to brand config: `passwordlessLoginEnabled` toggles passwordless login for the brand, and `passwordlessLoginDefault` presents it as the default login method (only shown when passwordless login is enabled). — [@dkidwell999](https://github.com/dkidwell999)

## 0.19.0

### Minor Changes

- [#52](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/52) [`0cb43dd`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/0cb43ddef3c3fbce46b52bdaae2dd4e094ada607) - Add `dynamicBrowserTab` config to the brand-config features section, controlling the blinking browser tab title shown when a user switches away from the tab (`enabled`, `awayTitle`, optional `defaultTitle`). — [@kewinnerygoldenhippo](https://github.com/kewinnerygoldenhippo)

- [#47](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/47) [`09ac981`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/09ac98180a687a3d717b9c635ca8382e0533ab70) - Add `subscriptionUpgradeModuleEnabled` boolean to the cart page config in brand-config, controlling whether the Subscription Upgrade Module is shown on the cart page. — [@kewinnerygoldenhippo](https://github.com/kewinnerygoldenhippo)

## 0.18.0

### Minor Changes

- [#46](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/46) [`8d1b59d`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/8d1b59d7e65171274e523f2757bbe4705294eb36) - Add a global `recommendationConfig` reference to the brand config `features` section. It points to a `recommendation-config` data model entry, letting brands select the recommendation config used to generate product recommendations site-wide. The brand-config model-sync now depends on `recommendation-config` to guarantee creation order. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- [#48](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/48) [`74a3329`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/74a3329fa6a96c71a3237c987e292d576e109b97) - Updates the `applyProfileReferenceRules` utility to return the ProfileReferenceApplicationType for use in product recommendations — [@steven-t-h](https://github.com/steven-t-h)

## 0.17.0

### Minor Changes

- [#44](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/44) [`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54) - Add `applicationType` select field (exclusive | preferred | required, defaults to preferred) to the `profile-reference-rule` model, exposed via the new `ProfileReferenceApplicationType` enum. — [@dkidwell999](https://github.com/dkidwell999)

- [#44](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/44) [`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54) - Add `recommendation-config` data model — a sibling of `profile-reference-rule` that defines how product recommendations are generated. Each entry in the `recommendations` list represents one recommendation slot with optional `requiredTags` and `excludedTags` (references to `product-tag`). The number of items in the list is the recommendation count. Registered in the cart plugin admin model-sync (phase 1). — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`2fde187`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2fde1871fb009a514e71c00a2edd499dea6f3f54)]:
  - @goldenhippo/builder-shared-schemas@0.17.0

## 0.16.0

### Minor Changes

- [#42](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/42) [`5a16bc2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/5a16bc2347007963c443ba896b537ddd723f5aac) - Add `promotional-card` section model for promotional card content blocks, with `rank` (number) and `product` (proreference) fields for positioning. — [@vbhavsargh](https://github.com/vbhavsargh)

## 0.15.0

### Minor Changes

- [#39](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/39) [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4) - Add `subscription-cancellation-panel` section model for the subscription cancellation flow. Exposes a `panelType` text field and is auto-provisioned by the cart plugin on save. — [@dkidwell999](https://github.com/dkidwell999)

- [#39](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/39) [`93ad2b3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/93ad2b35f64f110bae7f97cda7cd857bd4aabaf4) - Add `upsell-template` section model for the upsell offer page template. Auto-provisioned by the cart plugin on save. — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- [#38](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/38) [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267) - Updated page model to accept offer selector content and added package selector — [@vbhavsargh](https://github.com/vbhavsargh)

- [#38](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/38) [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267) - Updated brand config to accept new header and footer types. — [@vbhavsargh](https://github.com/vbhavsargh)

- [#38](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/38) [`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267) - Added header, footer, and offer selector content models. — [@vbhavsargh](https://github.com/vbhavsargh)

- Updated dependencies [[`c72d963`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c72d9630dabc68c271c5168051df006add07e267)]:
  - @goldenhippo/builder-shared-schemas@0.15.0

## 0.14.0

### Minor Changes

- [#35](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/35) [`95b5374`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/95b53743220e6e83456589dba955a326e2aa4192) - adds `Horizontal List` option to Product Grid Filter Type — [@vbhavsargh](https://github.com/vbhavsargh)

- [#36](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/36) [`4393201`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/4393201e3ac2ae97a8e87540d9c073bb7c4a7db3) - create new section type to default-website-section model — [@vbhavsargh](https://github.com/vbhavsargh)

- [#34](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/34) [`f652aa7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f652aa7fb3f9e11add533ea1f4e6d6383bf8d0d4) - Add profile-reference-rule model to cart schemas with conditional reference type selector (Tag / Ingredient / Category / UseCase) and per-field application rules. Extend builder-types to allow `required` as a string expression and `reference.model` to be optional. — [@steven-t-h](https://github.com/steven-t-h)

### Patch Changes

- Updated dependencies [[`f652aa7`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/f652aa7fb3f9e11add533ea1f4e6d6383bf8d0d4)]:
  - @goldenhippo/builder-shared-schemas@0.14.0
  - @goldenhippo/builder-types@0.14.0

## 0.13.0

### Minor Changes

- [#32](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/32) [`1b2e6e4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1b2e6e45cf4c722ab9e83050b9d6dd3d294dbd16) - Add new fields to product model: FAQ section, Featured ingredients, Ingredients accordion, Supplment facts, Featured icon labels — [@dkidwell999](https://github.com/dkidwell999)

### Patch Changes

- Updated dependencies [[`1b2e6e4`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/1b2e6e45cf4c722ab9e83050b9d6dd3d294dbd16)]:
  - @goldenhippo/builder-shared-schemas@0.13.0

## 0.11.0

### Patch Changes

- [#26](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/26) [`b93cbbc`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/b93cbbcec16d7d29dcb183c469b937d4dbad89a8) - move two new cart settings up one level in the schema — [@dkidwell999](https://github.com/dkidwell999)

## 0.10.0

### Minor Changes

- [#24](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/24) [`870c21c`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/870c21cdfc3f25cb583562e62e8d70f5d730b391) - Adds feature flags for groupCartContentsByPurchaseType and enabledCartFrequencyToggle — [@dkidwell999](https://github.com/dkidwell999)

## 0.9.3

### Patch Changes

- [`787e6cc`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/787e6cc8b34ec0b564146a1a48f8a73f2f39a941) - bump to latest shared schemas — [@steven-t-h](https://github.com/steven-t-h)

## 0.9.1

### Patch Changes

- [#19](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/19) [`c4b5504`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c4b5504d741f4eee4b862f212e1f5057cf1426ca) - Fixes the dynamic show/hide of global review settings on the page model and updates the related types. — [@steven-t-h](https://github.com/steven-t-h)

## 0.9.0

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
  - @goldenhippo/builder-shared-schemas@0.9.0
  - @goldenhippo/builder-types@0.9.0

## 0.8.0

### Minor Changes

- [#14](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/14) [`bc767f5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bc767f52374947ade09722ab3c6f569b5df406de) - Sync Builder.io model definitions with production and improve field usability. — [@steven-t-h](https://github.com/steven-t-h)

  Model sync (production parity):
  - Product: add `components` list field for Bundle type products (slug, displayName, description)
  - Product Group: change `shortDescription` to html, add `informationCallout` reference, accept `sectionModelId`
  - Brand Config: add `LINKLESS` header type, `subscriptionExperience`/`useDefaultFrequencies` features, `seo` object
  - Page: add `Multi-Group` PDP type with pdpTitle, pdpDescription, multiProductGroup; add `Bundle Group` offer selector type, `Slider Zoom` slider, `quantitySelector` label, `desktopSliderOverride` reference

  Plugin (builder-cart-plugin):
  - Move default-website-section creation earlier in model provisioning (Phase 3) so product group and page models can reference it
  - Wire `sectionModelId` through to productGroupModel and pageModel

  helperText & displayName improvements:
  - Add missing helperText to ~50 fields across all models for non-developer usability
  - Replace empty helperText values with meaningful guidance
  - Fix display name casing (Youtube → YouTube, Tiktok → TikTok, Twitter → Twitter / X)
  - Rename jargon-heavy labels (OOS → Out of Stock, Type → Product Page Type / Footer Type)
  - Add friendlyName to unlabeled fields (Bundle Components, Product Groups, Offer Options, etc.)

### Patch Changes

- Updated dependencies [[`bc767f5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bc767f52374947ade09722ab3c6f569b5df406de)]:
  - @goldenhippo/builder-shared-schemas@0.8.0
  - @goldenhippo/builder-types@0.8.0

## 0.7.0

### Minor Changes

- [#12](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/12) [`2c369e5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2c369e5b312a76ce808f8fe3607866cd366b351e) - **`builder-funnel-schemas` — Breaking: major restructure to ERP-sync model** — [@steven-t-h](https://github.com/steven-t-h)

  The funnel schema package has been redesigned around a new architecture where the ERP system (Hippo) is the source of truth for funnel structure and pricing. Builder.io holds lightweight lookup references (synced from the ERP) and the visual funnel pages.

  Removed models and types:
  - `createFunnelOfferModel` / `BuilderFunnelOfferContent` / `FunnelOfferPricingTier` / `OfferType` — `funnel-offer` model removed; offers are managed in the ERP
  - `createFunnelSplitTestModel` / `BuilderFunnelSplitTestContent` / `FunnelSplitTestStatus` / `FunnelSplitTestVariant` — `funnel-split-test` model removed; split test configuration is now embedded in the destination
  - `SUBSCRIPTION_FREQUENCIES` / `FREQUENCY_LABELS` / `calculateSubscriptionFrequency` / `SubscriptionFrequency` — subscription frequency utilities removed
  - `FunnelPricingTier` / `FunnelStep` / `FunnelStepType` / `FunnelStatus` — pricing and step types removed from funnel model

  Changed:
  - `funnel` model simplified to an ERP sync reference with fields: `name`, `type` (`Pre-purchase` | `Post-purchase`), `active`, `slug`, `productionId`
  - `BuilderFunnelContent` updated: added `type?: 'Pre-purchase' | 'Post-purchase'`; removed offer reference, pricing tiers, steps, and status fields
  - `funnel-destination` model updated: `defaultFunnel` replaces the previous offer-based routing; `splitTest` is now an embedded object (not a separate model reference)
  - Added `BuilderDestinationSplitTestOption` type

  **`builder-cart-schemas` — New enum exports and richer page types**
  - Exported enums from `page.model.ts`: `PageTypes`, `PdpTypes`, `OfferSelectorTypes`, `OfferSelectorSliderTypes`, `OfferSelectorDefaultPurchaseType`, `OfferSelectorSavingsType`
  - Exported `ProductGroupType` enum from `product-group.model`
  - Exported `FilterApplicationType` enum from `product-grid-filter-group.model`
  - `BuilderPageContent` discriminated union types updated with richer references to product, category, product group, and site banner content types
  - Brand config model updated with new configuration sections
  - Blog comment model field updates

  **`builder-shared-schemas` — Fixed content reference types**
  - `BuilderProductContent` reference fields (`tag`, `category`, `ingredient`, `useCase`) now correctly typed as `BuilderContentReference<T['data']>` instead of the previous double-wrapped `{ id: string; value: BuilderContentReference<T> }` shape

  **`builder-types` — `friendlyName` is now optional**
  - `friendlyName` on `BaseBuilderIOField` changed from required to optional, allowing field definitions without a display name override

### Patch Changes

- Updated dependencies [[`2c369e5`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/2c369e5b312a76ce808f8fe3607866cd366b351e)]:
  - @goldenhippo/builder-shared-schemas@0.7.0
  - @goldenhippo/builder-types@0.7.0

## 0.6.0

### Minor Changes

- [#10](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/10) [`3165fb3`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/3165fb32e49ef7bbcf898ca00ace61498b6d6a1b) - Add `cartDrawerEnabled` feature flag to brand-config schema — [@steven-t-h](https://github.com/steven-t-h)

## 0.5.0

### Minor Changes

- [#7](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/7) [`c6dcd3e`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c6dcd3e5552d4a7c25d9682f8fcd003291f7fd05) Thanks [@steven-t-h](https://github.com/steven-t-h)! - Add funnel plugin MVP with full model management
  - **builder-shared-schemas** (new): Extract shared product models (product, category, tag, ingredient, use-case) into dedicated package for reuse across cart and funnel scopes
  - **builder-funnel-schemas**: Add funnel data models (funnel-offer, funnel, funnel-destination, funnel-split-test), funnel-page model, subscription frequency utilities, and consumer utility functions (resolveDestinationConfig, getFunnelIdFromPage)
  - **builder-cart-schemas**: Migrate shared product models to builder-shared-schemas; re-export for backward compatibility

### Patch Changes

- Updated dependencies [[`c6dcd3e`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/c6dcd3e5552d4a7c25d9682f8fcd003291f7fd05)]:
  - @goldenhippo/builder-shared-schemas@0.5.0

## 0.4.0

### Minor Changes

- [#5](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/5) [`01c6750`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/01c6750377a95bf63e91b52f825198b1e4be1645) Thanks [@steven-t-h](https://github.com/steven-t-h)! - fix: add "type": "module" to package.json to align tsup output filenames with exports map

### Patch Changes

- Updated dependencies [[`01c6750`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/01c6750377a95bf63e91b52f825198b1e4be1645)]:
  - @goldenhippo/builder-types@0.4.0

## 0.3.0

### Minor Changes

- [#3](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/3) [`bba875b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bba875ba2dfe5ddfda00912e7e582d8e7534927d) Thanks [@steven-t-h](https://github.com/steven-t-h)! - added child reference types

### Patch Changes

- Updated dependencies [[`bba875b`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/bba875ba2dfe5ddfda00912e7e582d8e7534927d)]:
  - @goldenhippo/builder-types@0.3.0

## 0.2.0

### Minor Changes

- [#1](https://github.com/GoldenHippoMedia/golden-hippo-builder/pull/1) [`39adda2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/39adda296dc6ea54273176797b66e001787deda8) Thanks [@steven-t-h](https://github.com/steven-t-h)! - update README files for better navigation

### Patch Changes

- Updated dependencies [[`39adda2`](https://github.com/GoldenHippoMedia/golden-hippo-builder/commit/39adda296dc6ea54273176797b66e001787deda8)]:
  - @goldenhippo/builder-types@0.2.0
