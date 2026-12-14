import { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import type BuilderApi from '@services/builder-api';
import { applyPatchLocally, syncVariationsShared } from './split-test-writes';

/** Flows flagged as the brand default (regardless of whether they're active). */
export const flaggedDefaults = (flows: BuilderOfferFlowContent[]): BuilderOfferFlowContent[] =>
  flows.filter((flow) => flow.data?.isDefault === true);

/**
 * Same ordering the schemas' selectOfferFlow uses to break ties between defaults (priority, then most recently
 * updated, then id) — so the banner can say which flow is actually being served.
 */
const byPrecedence = (a: BuilderOfferFlowContent, b: BuilderOfferFlowContent): number =>
  (b.data?.priority ?? 0) - (a.data?.priority ?? 0) ||
  (b.lastUpdated ?? 0) - (a.lastUpdated ?? 0) ||
  (a.id ?? '').localeCompare(b.id ?? '');

export type DefaultFlowStatus =
  | { kind: 'ok' }
  | { kind: 'none' }
  | { kind: 'multiple'; flagged: BuilderOfferFlowContent[]; winnerId?: string };

export const defaultFlowStatus = (flows: BuilderOfferFlowContent[]): DefaultFlowStatus => {
  const flagged = flaggedDefaults(flows);
  const active = flagged.filter((flow) => flow.data?.active !== false);
  if (flagged.length > 1) {
    return {
      kind: 'multiple',
      flagged: [...flagged].sort(byPrecedence),
      winnerId: [...active].sort(byPrecedence)[0]?.id,
    };
  }
  return active.length === 1 ? { kind: 'ok' } : { kind: 'none' };
};

/** Clear the default flag on a flow (sends the full data so it's correct whether the API merges or replaces). */
export const clearDefaultFlag = async (
  api: BuilderApi,
  flow: BuilderOfferFlowContent,
): Promise<BuilderOfferFlowContent> => {
  if (!flow.id) return flow;
  const data = { ...(flow.data ?? {}), isDefault: false };
  // Keep any split test variation copies in step so they don't keep showing the old default flag.
  const variations = syncVariationsShared(flow, data);
  if (variations) {
    const patch = { data, variations };
    await api.patchOfferFlow(flow.id, patch);
    return applyPatchLocally(flow, patch);
  }
  await api.saveOfferFlow(flow.id, data);
  return { ...flow, data } as BuilderOfferFlowContent;
};
