import { BuilderOfferFlowContent, type OfferFlowSplitTestStatus } from '@goldenhippo/builder-cart-schemas';

export type FlowTypeFilter = 'all' | 'split-tests';
export type SplitStatusFilter = 'any' | OfferFlowSplitTestStatus;

/** A flow is a split test once it carries our marker or any Builder variations (e.g. created in Builder's UI). */
export const isSplitTestFlow = (flow: BuilderOfferFlowContent): boolean =>
  Boolean(flow.data?.splitTest) || Object.keys((flow as any).variations ?? {}).length > 0;

/** Builder-created tests have variations but no marker yet; they behave as drafts until started here. */
export const splitTestStatusOf = (flow: BuilderOfferFlowContent): OfferFlowSplitTestStatus =>
  flow.data?.splitTest?.status ?? 'draft';

export const SPLIT_STATUSES: OfferFlowSplitTestStatus[] = ['running', 'paused', 'draft'];

export type SplitTestCounts = { total: number } & Record<OfferFlowSplitTestStatus, number>;

export const countSplitTests = (flows: BuilderOfferFlowContent[]): SplitTestCounts => {
  const counts: SplitTestCounts = { total: 0, draft: 0, running: 0, paused: 0, ended: 0 };
  for (const flow of flows) {
    if (!isSplitTestFlow(flow)) continue;
    counts.total += 1;
    counts[splitTestStatusOf(flow)] += 1;
  }
  return counts;
};

/** Filters by flow type and, for split tests, by test status. A status filter only ever matches split tests. */
export const matchesFlowFilters = (
  flow: BuilderOfferFlowContent,
  type: FlowTypeFilter,
  status: SplitStatusFilter,
): boolean => {
  if (type === 'all') return true;
  if (!isSplitTestFlow(flow)) return false;
  return status === 'any' || splitTestStatusOf(flow) === status;
};
