import type { BuilderOfferFlowData } from '../data/offer-flow.model';

/**
 * Fields a split test variation is allowed to change. Everything else (conditions, priority, active, isDefault,
 * audience flags, lookback) is shared and always read from the base entry, so targeting can never diverge.
 */
export const SPLIT_TEST_VARIANT_FIELDS = ['steps', 'stepTarget'] as const;

/** A Builder variation, as loosely as its own `BuilderContentVariation` type describes it (data is an open record). */
export type SplitTestVariation = {
  id?: string;
  name?: string;
  testRatio?: number;
  data?: Partial<BuilderOfferFlowData> | { [key: string]: any };
};

/**
 * Minimal structural shape of a Builder entry with native A/B variations. Matches Builder's own content type, whose
 * `variations` map may hold `undefined` values, so a fetched `BuilderOfferFlowContent` can be passed straight in.
 */
export type SplitTestEntry = {
  id?: string;
  testRatio?: number;
  data?: BuilderOfferFlowData;
  variations?: Record<string, SplitTestVariation | undefined>;
};

export type SplitTestVariant = {
  /** The entry id for the control, the Builder variation id otherwise. */
  id: string;
  name: string;
  isControl: boolean;
  /** Share of traffic, 0-1, normalized so all variants sum to 1. */
  weight: number;
  data: Partial<BuilderOfferFlowData>;
};

export type SplitTestAssignment = {
  testId: string;
  variantId: string;
  variantName: string;
  isControl: boolean;
  weight: number;
};

const CONTROL_NAME = 'Control';

/** All variants of an entry (control first) with weights normalized to sum to 1. Control gets the leftover ratio. */
export const getSplitTestVariants = (entry: SplitTestEntry): SplitTestVariant[] => {
  const entryId = entry.id ?? '';
  const variations = Object.entries(entry.variations ?? {}).flatMap(([key, v]) =>
    v
      ? [
          {
            id: v.id ?? key,
            name: v.name ?? v.id ?? key,
            ratio: Math.max(0, v.testRatio ?? 0),
            data: (v.data ?? {}) as Partial<BuilderOfferFlowData>,
          },
        ]
      : [],
  );
  const variationTotal = variations.reduce((sum, v) => sum + v.ratio, 0);
  const controlRatio = Math.max(0, entry.testRatio ?? 1 - variationTotal);
  const total = controlRatio + variationTotal;

  const all = [
    { id: entryId, name: CONTROL_NAME, ratio: controlRatio, data: entry.data ?? {}, isControl: true },
    ...variations.map((v) => ({ ...v, isControl: false })),
  ];
  return all.map(({ ratio, ...v }) => ({ ...v, weight: total > 0 ? ratio / total : 1 / all.length }));
};

/** Is this entry an actively served split test? Variations of draft/paused/ended tests are never served. */
export const isSplitTestRunning = (entry: SplitTestEntry): boolean =>
  entry.data?.splitTest?.status === 'running' && Object.keys(entry.variations ?? {}).length > 0;

/** FNV-1a hash of a string mapped to [0, 1). Stable across runtimes, so the plugin and the API agree. */
export const hashToUnitInterval = (input: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash / 0x100000000;
};

/**
 * Deterministically assigns an order to a variant: the same order always gets the same variant for a given test.
 * Returns null when the entry is not a running split test.
 */
export const pickSplitTestVariant = (entry: SplitTestEntry, orderId: string): SplitTestAssignment | null => {
  if (!isSplitTestRunning(entry)) return null;
  const variants = getSplitTestVariants(entry);
  const point = hashToUnitInterval(`${orderId}:${entry.id ?? ''}`);

  let cumulative = 0;
  let chosen = variants[variants.length - 1];
  for (const variant of variants) {
    cumulative += variant.weight;
    if (point < cumulative) {
      chosen = variant;
      break;
    }
  }
  return {
    testId: entry.id ?? '',
    variantId: chosen.id,
    variantName: chosen.name,
    isControl: chosen.isControl,
    weight: chosen.weight,
  };
};

/**
 * Looks a variant up by id instead of hashing, ignoring the test's status. This is for previewing a specific
 * variant (drafts and paused tests included), not for serving traffic. Returns null when the entry has no
 * variations or no variant has that id. The control's id is the entry id.
 */
export const getSplitTestAssignmentById = (entry: SplitTestEntry, variantId: string): SplitTestAssignment | null => {
  if (Object.keys(entry.variations ?? {}).length === 0) return null;
  const variant = getSplitTestVariants(entry).find((v) => v.id === variantId);
  if (!variant) return null;
  return {
    testId: entry.id ?? '',
    variantId: variant.id,
    variantName: variant.name,
    isControl: variant.isControl,
    weight: variant.weight,
  };
};

/**
 * Applies an assignment to the entry: base data, with only the variant-controlled fields overridden.
 * The control assignment returns the entry unchanged.
 */
export const applySplitTestAssignment = <T extends SplitTestEntry>(entry: T, assignment: SplitTestAssignment): T => {
  if (assignment.isControl) return entry;

  const variant = getSplitTestVariants(entry).find((v) => v.id === assignment.variantId);
  const overrides: Partial<BuilderOfferFlowData> = {};
  for (const field of SPLIT_TEST_VARIANT_FIELDS) {
    const value = variant?.data[field] as unknown;
    // undefined = inherit the control's value; null = the variant explicitly clears it (e.g. "show all steps").
    if (value !== undefined) {
      (overrides as Record<string, unknown>)[field] = value ?? undefined;
    }
  }
  return { ...entry, data: { ...entry.data, ...overrides } as BuilderOfferFlowData };
};

/**
 * Assigns the order to a variant by hash and applies it.
 * Returns the entry unchanged (and a null assignment) when it isn't a running split test.
 */
export const applySplitTestVariant = <T extends SplitTestEntry>(
  entry: T,
  orderId: string,
): { entry: T; assignment: SplitTestAssignment | null } => {
  const assignment = pickSplitTestVariant(entry, orderId);
  if (!assignment) return { entry, assignment };
  return { entry: applySplitTestAssignment(entry, assignment), assignment };
};
