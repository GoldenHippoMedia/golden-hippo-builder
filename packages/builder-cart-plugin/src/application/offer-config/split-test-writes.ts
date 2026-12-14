import {
  BuilderOfferFlowContent,
  getSplitTestVariants,
  type OfferFlowSplitTestStatus,
} from '@goldenhippo/builder-cart-schemas';

/**
 * Pure builders for the Builder Write API PATCH bodies behind each split test action. Every body that touches
 * variations sends the full `variations` map, so it is correct whether the API merges or replaces that map.
 */

type Variation = { id: string; name?: string; testRatio?: number; data?: Record<string, any>; [key: string]: any };
export type SplitTestPatch = { data?: Record<string, any>; testRatio?: number; variations?: Record<string, Variation> };

export type VariantRow = { id: string; name: string; isControl: boolean };

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const baseData = (flow: BuilderOfferFlowContent): Record<string, any> => (flow.data ?? {}) as Record<string, any>;
const variationsOf = (flow: BuilderOfferFlowContent): Record<string, Variation> =>
  ((flow as any).variations ?? {}) as Record<string, Variation>;

/** Variants in display order (control first) with their current weight as a whole percentage. */
export const variantRows = (flow: BuilderOfferFlowContent): (VariantRow & { percent: number })[] =>
  getSplitTestVariants(flow as any).map((v) => ({
    id: v.id,
    name: v.name,
    isControl: v.isControl,
    // Two decimals so 1/3 round-trips as 33.34 / 33.33 / 33.33 (what's stored) rather than 33 / 33 / 33.
    percent: Math.round(v.weight * 10000) / 100,
  }));

export const newVariationId = (): string =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^a-z0-9]/gi, '').slice(0, 32);

/** Percent weights (up to 2 decimals) → ratios rounded to 4 places that sum to exactly 1 (control absorbs the rounding). */
export const percentsToRatios = (
  percents: Record<string, number>,
  controlId: string,
): { testRatio: number; byVariation: Record<string, number> } => {
  const byVariation: Record<string, number> = {};
  let others = 0;
  for (const [id, pct] of Object.entries(percents)) {
    if (id === controlId) continue;
    byVariation[id] = Math.round((pct / 100) * 10000) / 10000;
    others += byVariation[id];
  }
  return { testRatio: Math.round((1 - others) * 10000) / 10000, byVariation };
};

/**
 * Sets one variant's percentage and scales the others proportionally to fill the rest, keeping whole percentages
 * that total exactly 100 with every variant at least 1.
 */
export const rebalance = (percents: Record<string, number>, id: string, value: number): Record<string, number> => {
  const ids = Object.keys(percents);
  const others = ids.filter((k) => k !== id);
  if (others.length === 0) return { [id]: 100 };
  const clamped = Math.min(Math.max(1, Math.round(value) || 1), 100 - others.length);
  const remaining = 100 - clamped;
  const otherTotal = others.reduce((sum, k) => sum + percents[k], 0);

  const next: Record<string, number> = { [id]: clamped };
  let assigned = 0;
  for (const k of others) {
    const share = otherTotal > 0 ? percents[k] / otherTotal : 1 / others.length;
    next[k] = Math.max(1, Math.round(remaining * share));
    assigned += next[k];
  }
  // Absorb rounding drift in the largest other variant, never dropping it below 1.
  const largest = others.reduce((a, b) => (next[b] > next[a] ? b : a), others[0]);
  next[largest] = Math.max(1, next[largest] + (remaining - assigned));
  return next;
};

/**
 * An even split, to two decimals, that totals exactly 100 — e.g. three variants → 33.34 / 33.33 / 33.33, the same
 * convention Builder uses. The first id (control) takes the leftover so the total never drifts.
 */
export const evenPercents = (ids: string[]): Record<string, number> => {
  const base = Math.floor(10000 / ids.length) / 100;
  const out: Record<string, number> = {};
  ids.forEach((id, i) => {
    out[id] = i === 0 ? Math.round((100 - base * (ids.length - 1)) * 100) / 100 : base;
  });
  return out;
};

/** Start a draft test around an existing flow: control at 100%, no variations yet. */
export const buildStartDraft = (flow: BuilderOfferFlowContent, testName: string): SplitTestPatch => ({
  testRatio: 1,
  data: { ...clone(baseData(flow)), splitTest: { name: testName, status: 'draft' } },
});

/** Add a variation cloned from the base flow, then split traffic evenly across all variants. */
export const buildAddVariant = (flow: BuilderOfferFlowContent, name: string): SplitTestPatch => {
  const id = newVariationId();
  const data = clone(baseData(flow));
  delete data.splitTest;
  const variations = { ...clone(variationsOf(flow)), [id]: { id, name, testRatio: 0, data } };
  const controlId = flow.id ?? '';
  const percents = evenPercents([controlId, ...Object.keys(variations)]);
  return { ...buildWeights({ ...flow, variations } as any, percents) };
};

/** Persist weights (whole percentages keyed by variant id, control keyed by the entry id). */
export const buildWeights = (flow: BuilderOfferFlowContent, percents: Record<string, number>): SplitTestPatch => {
  const { testRatio, byVariation } = percentsToRatios(percents, flow.id ?? '');
  const variations = clone(variationsOf(flow));
  for (const [id, ratio] of Object.entries(byVariation)) {
    if (variations[id]) variations[id].testRatio = ratio;
  }
  return { testRatio, variations };
};

export const buildRename = (flow: BuilderOfferFlowContent, variationId: string, name: string): SplitTestPatch => {
  const variations = clone(variationsOf(flow));
  if (variations[variationId]) variations[variationId].name = name;
  return { variations };
};

export const buildRemoveVariant = (flow: BuilderOfferFlowContent, variationId: string): SplitTestPatch => {
  const variations = clone(variationsOf(flow));
  delete variations[variationId];
  const ids = [flow.id ?? '', ...Object.keys(variations)];
  return buildWeights({ ...flow, variations } as any, evenPercents(ids)) as SplitTestPatch;
};

export const buildStatus = (flow: BuilderOfferFlowContent, status: OfferFlowSplitTestStatus): SplitTestPatch => {
  const current = baseData(flow).splitTest ?? {};
  return {
    data: {
      ...clone(baseData(flow)),
      splitTest: {
        ...current,
        status,
        ...(status === 'running' && !current.startedAt ? { startedAt: new Date().toISOString() } : {}),
      },
    },
  };
};

/** Save edits made to one variation's own data (steps / step target). */
export const buildVariationData = (
  flow: BuilderOfferFlowContent,
  variationId: string,
  data: Record<string, any>,
): SplitTestPatch => {
  const variations = clone(variationsOf(flow));
  const existing = variations[variationId];
  variations[variationId] = { ...existing, id: variationId, data: { ...(existing?.data ?? {}), ...clone(data) } };
  return { variations };
};

/**
 * End the test and keep `winnerId` (the entry id for Control, else a variation id). The same entry stays live:
 * a winning variation's steps/step target are written over the base, then variations and the marker are cleared.
 * `splitTest` is set to null rather than omitted so it clears whether the API merges or replaces `data`.
 */
export const buildEnd = (flow: BuilderOfferFlowContent, winnerId: string): SplitTestPatch => {
  const data = clone(baseData(flow));
  const winner = variationsOf(flow)[winnerId];
  if (winner?.data) {
    if (winner.data.steps !== undefined) data.steps = clone(winner.data.steps);
    if (winner.data.stepTarget !== undefined) data.stepTarget = winner.data.stepTarget;
  }
  data.splitTest = null;
  return { testRatio: 1, variations: {}, data };
};

/** Mirror a PATCH body onto the locally cached flow so the list updates without a refetch. */
export const applyPatchLocally = (flow: BuilderOfferFlowContent, patch: SplitTestPatch): BuilderOfferFlowContent =>
  ({
    ...flow,
    ...(patch.testRatio !== undefined ? { testRatio: patch.testRatio } : {}),
    ...(patch.variations !== undefined ? { variations: patch.variations } : {}),
    ...(patch.data !== undefined ? { data: patch.data } : {}),
  }) as BuilderOfferFlowContent;

/**
 * Variations carry a full copy of the flow's data, but only `steps` and `stepTarget` are theirs — everything else is
 * shared and served from the base. This refreshes the shared fields of each variation copy from `baseData` so the
 * copies (visible in Builder's own UI) never show stale targeting or default flags. Returns null when there are none.
 */
export const syncVariationsShared = (
  flow: BuilderOfferFlowContent,
  baseData: Record<string, any>,
): Record<string, Variation> | null => {
  const variations = clone(variationsOf(flow));
  const ids = Object.keys(variations);
  if (ids.length === 0) return null;
  const shared = clone(baseData);
  delete shared.splitTest;
  delete shared.steps;
  delete shared.stepTarget;
  for (const id of ids) {
    const own = variations[id].data ?? {};
    variations[id].data = {
      ...clone(shared),
      ...(own.steps !== undefined ? { steps: own.steps } : {}),
      ...(own.stepTarget !== undefined ? { stepTarget: own.stepTarget } : {}),
    };
  }
  return variations;
};
