import { describe, expect, it } from 'vitest';
import type { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import { countSplitTests, isSplitTestFlow, matchesFlowFilters, splitTestStatusOf } from './flow-filters';

const flow = (data: Record<string, unknown> = {}, variations: Record<string, unknown> = {}) =>
  ({ id: 'f', data: { name: 'F', ...data }, variations }) as unknown as BuilderOfferFlowContent;

const plain = flow();
const running = flow({ splitTest: { status: 'running' } }, { v1: {} });
const paused = flow({ splitTest: { status: 'paused' } }, { v1: {} });
const draft = flow({ splitTest: { status: 'draft' } });
const builderMade = flow({}, { v1: {} }); // variations but no marker

describe('isSplitTestFlow / splitTestStatusOf', () => {
  it('detects tests by marker or by variations', () => {
    expect([plain, running, draft, builderMade].map(isSplitTestFlow)).toEqual([false, true, true, true]);
  });
  it('treats a Builder-created test as a draft', () => {
    expect(splitTestStatusOf(builderMade)).toBe('draft');
    expect(splitTestStatusOf(running)).toBe('running');
  });
  it('does not treat a cleared marker as a test', () => {
    expect(isSplitTestFlow(flow({ splitTest: null }))).toBe(false);
  });
});

describe('countSplitTests', () => {
  it('counts tests overall and by status', () => {
    expect(countSplitTests([plain, running, paused, draft, builderMade])).toEqual({
      total: 4,
      running: 1,
      paused: 1,
      draft: 2,
      ended: 0,
    });
  });
});

describe('matchesFlowFilters', () => {
  const all = [plain, running, paused, draft, builderMade];
  it('shows everything by default', () => {
    expect(all.filter((f) => matchesFlowFilters(f, 'all', 'any'))).toHaveLength(5);
  });
  it('shows only split tests', () => {
    expect(all.filter((f) => matchesFlowFilters(f, 'split-tests', 'any'))).toHaveLength(4);
  });
  it('narrows split tests by status', () => {
    expect(all.filter((f) => matchesFlowFilters(f, 'split-tests', 'running'))).toEqual([running]);
    expect(all.filter((f) => matchesFlowFilters(f, 'split-tests', 'draft'))).toEqual([draft, builderMade]);
  });
});
