import { describe, expect, it } from 'vitest';
import {
  applySplitTestAssignment,
  applySplitTestVariant,
  getSplitTestAssignmentById,
  getSplitTestVariants,
  hashToUnitInterval,
  isSplitTestRunning,
  pickSplitTestVariant,
  type SplitTestEntry,
} from './split-test';

const entry = (status: 'draft' | 'running' | 'paused' | 'ended' | undefined, overrides: Partial<SplitTestEntry> = {}) =>
  ({
    id: 'flow1',
    testRatio: 0.5,
    data: {
      name: 'Base',
      priority: 5,
      stepTarget: 2,
      steps: [{ offers: [{ offer: 'base-offer' }] }],
      ...(status ? { splitTest: { status } } : {}),
    },
    variations: {
      v1: {
        id: 'v1',
        name: 'Variant B',
        testRatio: 0.5,
        data: { name: 'Variant copy', priority: 99, stepTarget: 3, steps: [{ offers: [{ offer: 'b-offer' }] }] },
      },
    },
    ...overrides,
  }) as SplitTestEntry;

describe('hashToUnitInterval', () => {
  it('is deterministic and within [0, 1)', () => {
    const a = hashToUnitInterval('order-1:flow1');
    expect(a).toBe(hashToUnitInterval('order-1:flow1'));
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(1);
  });
});

describe('getSplitTestVariants', () => {
  it('puts control first and normalizes weights', () => {
    const variants = getSplitTestVariants(entry('running'));
    expect(variants.map((v) => v.id)).toEqual(['flow1', 'v1']);
    expect(variants.map((v) => v.weight)).toEqual([0.5, 0.5]);
    expect(variants[0].isControl).toBe(true);
  });

  it('gives control the leftover ratio when testRatio is missing', () => {
    const variants = getSplitTestVariants(
      entry('running', {
        testRatio: undefined,
        variations: { v1: { id: 'v1', testRatio: 0.25 }, v2: { id: 'v2', testRatio: 0.25 } },
      }),
    );
    expect(variants.map((v) => v.weight)).toEqual([0.5, 0.25, 0.25]);
  });
});

describe('isSplitTestRunning', () => {
  it.each(['draft', 'paused', 'ended', undefined] as const)('is false for %s', (status) => {
    expect(isSplitTestRunning(entry(status))).toBe(false);
  });
  it('is true only when running with variations', () => {
    expect(isSplitTestRunning(entry('running'))).toBe(true);
    expect(isSplitTestRunning(entry('running', { variations: {} }))).toBe(false);
  });
});

describe('pickSplitTestVariant', () => {
  it('returns null when not running', () => {
    expect(pickSplitTestVariant(entry('draft'), 'o1')).toBeNull();
  });

  it('is sticky per order', () => {
    const first = pickSplitTestVariant(entry('running'), 'order-42');
    expect(pickSplitTestVariant(entry('running'), 'order-42')).toEqual(first);
  });

  it('splits traffic close to the configured weights', () => {
    const e = entry('running', { testRatio: 0.7, variations: { v1: { id: 'v1', testRatio: 0.3 } } });
    let control = 0;
    const n = 20000;
    for (let i = 0; i < n; i += 1) {
      if (pickSplitTestVariant(e, `order-${i}`)?.isControl) control += 1;
    }
    expect(control / n).toBeGreaterThan(0.67);
    expect(control / n).toBeLessThan(0.73);
  });

  it('sends everything to the only weighted variant', () => {
    const e = entry('running', { testRatio: 0, variations: { v1: { id: 'v1', testRatio: 1 } } });
    for (let i = 0; i < 50; i += 1) expect(pickSplitTestVariant(e, `o${i}`)?.variantId).toBe('v1');
  });
});

describe('applySplitTestVariant', () => {
  const orderFor = (wantControl: boolean) => {
    for (let i = 0; i < 1000; i += 1) {
      if (pickSplitTestVariant(entry('running'), `o${i}`)?.isControl === wantControl) return `o${i}`;
    }
    throw new Error('no order found');
  };

  it('returns the entry untouched when not running', () => {
    const e = entry('paused');
    const result = applySplitTestVariant(e, 'o1');
    expect(result.entry).toBe(e);
    expect(result.assignment).toBeNull();
  });

  it('returns base data for control', () => {
    const result = applySplitTestVariant(entry('running'), orderFor(true));
    expect(result.assignment?.isControl).toBe(true);
    expect(result.entry.data?.steps?.[0].offers?.[0].offer).toBe('base-offer');
  });

  it('overrides only variant fields and keeps shared fields from the base', () => {
    const result = applySplitTestVariant(entry('running'), orderFor(false));
    expect(result.assignment?.variantId).toBe('v1');
    expect(result.entry.data?.steps?.[0].offers?.[0].offer).toBe('b-offer');
    expect(result.entry.data?.stepTarget).toBe(3);
    expect(result.entry.data?.priority).toBe(5);
    expect(result.entry.data?.name).toBe('Base');
  });

  it('lets a variant explicitly clear a field with null', () => {
    const e = entry('running', {
      testRatio: 0,
      variations: { v1: { id: 'v1', name: 'B', testRatio: 1, data: { stepTarget: null as unknown as undefined } } },
    });
    const result = applySplitTestVariant(e, 'any-order');
    expect(result.assignment?.variantId).toBe('v1');
    expect(result.entry.data?.stepTarget).toBeUndefined();
  });
});

describe('getSplitTestAssignmentById / applySplitTestAssignment', () => {
  it('finds a variant by id whatever the test status, so drafts can be previewed', () => {
    for (const status of ['draft', 'running', 'paused', 'ended', undefined] as const) {
      const assignment = getSplitTestAssignmentById(entry(status), 'v1');
      expect(assignment).toMatchObject({
        testId: 'flow1',
        variantId: 'v1',
        variantName: 'Variant B',
        isControl: false,
      });
    }
  });

  it('treats the entry id as the control', () => {
    expect(getSplitTestAssignmentById(entry('draft'), 'flow1')).toMatchObject({
      variantId: 'flow1',
      variantName: 'Control',
      isControl: true,
    });
  });

  it('returns null for an unknown variant or an entry with no variations', () => {
    expect(getSplitTestAssignmentById(entry('running'), 'nope')).toBeNull();
    expect(getSplitTestAssignmentById(entry('running', { variations: {} }), 'flow1')).toBeNull();
  });

  it('applies only the variant-controlled fields and leaves the control untouched', () => {
    const e = entry('draft');
    const variant = applySplitTestAssignment(e, getSplitTestAssignmentById(e, 'v1')!);
    expect(variant.data?.steps).toEqual([{ offers: [{ offer: 'b-offer' }] }]);
    expect(variant.data?.stepTarget).toBe(3);
    expect(variant.data?.name).toBe('Base');
    expect(variant.data?.priority).toBe(5);
    expect(applySplitTestAssignment(e, getSplitTestAssignmentById(e, 'flow1')!)).toBe(e);
  });
});

describe('entries typed as Builder content', () => {
  it("ignores variations whose value is undefined, which Builder's own type allows", () => {
    const e = entry('running', {
      variations: { gone: undefined, v1: { id: 'v1', name: 'Variant B', testRatio: 0.5, data: {} } },
    });

    expect(getSplitTestVariants(e).map((v) => v.id)).toEqual(['flow1', 'v1']);
    expect(getSplitTestAssignmentById(e, 'gone')).toBeNull();
  });
});
