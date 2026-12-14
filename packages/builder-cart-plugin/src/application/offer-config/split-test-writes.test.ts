import { describe, expect, it } from 'vitest';
import type { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import {
  buildAddVariant,
  buildEnd,
  buildStartDraft,
  buildStatus,
  buildVariationData,
  buildWeights,
  evenPercents,
  percentsToRatios,
  rebalance,
  syncVariationsShared,
} from './split-test-writes';

const flow = (extra: Record<string, unknown> = {}) =>
  ({
    id: 'f1',
    testRatio: 1,
    data: { name: 'Base', stepTarget: 2, steps: [{ offers: [{ offer: 'a' }] }] },
    variations: {},
    ...extra,
  }) as unknown as BuilderOfferFlowContent;

const withVariant = () =>
  flow({
    testRatio: 0.5,
    data: { name: 'Base', steps: [{ offers: [{ offer: 'a' }] }], splitTest: { name: 'T', status: 'draft' } },
    variations: {
      v1: { id: 'v1', name: 'B', testRatio: 0.5, data: { steps: [{ offers: [{ offer: 'b' }] }], stepTarget: 3 } },
    },
  });

describe('rebalance', () => {
  it('always totals 100 with every variant >= 1', () => {
    for (const value of [-5, 0, 1, 33, 50, 98, 99, 150]) {
      const next = rebalance({ a: 34, b: 33, c: 33 }, 'a', value);
      expect(Object.values(next).reduce((x, y) => x + y, 0)).toBe(100);
      expect(Math.min(...Object.values(next))).toBeGreaterThanOrEqual(1);
    }
  });
  it('gives a lone variant 100', () => {
    expect(rebalance({ a: 100 }, 'a', 40)).toEqual({ a: 100 });
  });
});

describe('percentsToRatios', () => {
  it('sums to exactly 1 with the control absorbing rounding', () => {
    const { testRatio, byVariation } = percentsToRatios({ c: 34, v1: 33, v2: 33 }, 'c');
    expect(testRatio + byVariation.v1 + byVariation.v2).toBeCloseTo(1, 10);
    expect(byVariation.v1).toBe(0.33);
  });
});

describe('evenPercents', () => {
  it('splits to 100', () => {
    expect(Object.values(evenPercents(['a', 'b', 'c'])).reduce((x, y) => x + y, 0)).toBeCloseTo(100, 10);
  });
  it('gives thirds as 33.34 / 33.33 / 33.33 with control taking the extra', () => {
    expect(evenPercents(['c', 'v1', 'v2'])).toEqual({ c: 33.34, v1: 33.33, v2: 33.33 });
  });
  it('writes exact-as-possible ratios for thirds', () => {
    const { testRatio, byVariation } = percentsToRatios(evenPercents(['c', 'v1', 'v2']), 'c');
    expect(testRatio).toBe(0.3334);
    expect(byVariation).toEqual({ v1: 0.3333, v2: 0.3333 });
  });
  it('splits two evenly as 50 / 50', () => {
    expect(evenPercents(['a', 'b'])).toEqual({ a: 50, b: 50 });
  });
});

describe('buildStartDraft', () => {
  it('marks a draft at 100% control without touching the original', () => {
    const f = flow();
    const patch = buildStartDraft(f, 'Test');
    expect(patch.testRatio).toBe(1);
    expect(patch.data?.splitTest).toEqual({ name: 'Test', status: 'draft' });
    expect(f.data?.splitTest).toBeUndefined();
  });
});

describe('buildAddVariant', () => {
  it('clones the base without the marker and splits evenly', () => {
    const patch = buildAddVariant(flow({ data: { name: 'Base', splitTest: { status: 'draft' } } }), 'Variant B');
    const [v] = Object.values(patch.variations ?? {});
    expect(v.name).toBe('Variant B');
    expect(v.data?.splitTest).toBeUndefined();
    expect(patch.testRatio).toBe(0.5);
    expect(v.testRatio).toBe(0.5);
  });
});

describe('buildWeights', () => {
  it('writes ratios onto variations and control', () => {
    const patch = buildWeights(withVariant(), { f1: 70, v1: 30 });
    expect(patch.testRatio).toBe(0.7);
    expect(patch.variations?.v1.testRatio).toBe(0.3);
  });
});

describe('buildStatus', () => {
  it('stamps startedAt once when going running', () => {
    const patch = buildStatus(withVariant(), 'running');
    expect(patch.data?.splitTest.status).toBe('running');
    expect(patch.data?.splitTest.startedAt).toBeTruthy();
  });
});

describe('buildVariationData', () => {
  it('only changes the targeted variation and keeps its other fields', () => {
    const patch = buildVariationData(withVariant(), 'v1', { stepTarget: 5 });
    expect(patch.variations?.v1.data?.stepTarget).toBe(5);
    expect(patch.variations?.v1.data?.steps).toBeDefined();
    expect(patch.variations?.v1.name).toBe('B');
  });
});

describe('buildEnd', () => {
  it('control wins: clears variations and marker, keeps base steps', () => {
    const patch = buildEnd(withVariant(), 'f1');
    expect(patch.variations).toEqual({});
    expect(patch.testRatio).toBe(1);
    expect(patch.data?.splitTest).toBeNull();
    expect(patch.data?.steps?.[0].offers[0].offer).toBe('a');
  });
  it('variation wins: writes its steps and step target over the base', () => {
    const patch = buildEnd(withVariant(), 'v1');
    expect(patch.data?.steps?.[0].offers[0].offer).toBe('b');
    expect(patch.data?.stepTarget).toBe(3);
    expect(patch.data?.name).toBe('Base');
  });
});

describe('syncVariationsShared', () => {
  it('refreshes shared fields on each variation but keeps its own steps and step target', () => {
    const f = flow({
      data: { name: 'Base', isDefault: false, priority: 3, splitTest: { status: 'draft' }, steps: [{ x: 'base' }] },
      variations: {
        v1: { id: 'v1', name: 'B', data: { name: 'Old', isDefault: true, steps: [{ x: 'own' }], stepTarget: 2 } },
      },
    });
    const synced = syncVariationsShared(f, { name: 'Base', isDefault: false, priority: 3, steps: [{ x: 'new-base' }] });
    expect(synced?.v1.data).toEqual({
      name: 'Base',
      isDefault: false,
      priority: 3,
      steps: [{ x: 'own' }],
      stepTarget: 2,
    });
    expect(synced?.v1.name).toBe('B');
  });

  it('returns null when there are no variations', () => {
    expect(syncVariationsShared(flow(), { name: 'Base' })).toBeNull();
  });
});
