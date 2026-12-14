import { describe, expect, it } from 'vitest';
import type { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import { defaultFlowStatus } from './default-flow';

const flow = (id: string, data: Record<string, unknown>, lastUpdated = 0) =>
  ({ id, lastUpdated, data: { name: id, ...data } }) as unknown as BuilderOfferFlowContent;

describe('defaultFlowStatus', () => {
  it('is ok with exactly one active default', () => {
    expect(defaultFlowStatus([flow('a', { isDefault: true }), flow('b', {})])).toEqual({ kind: 'ok' });
  });
  it('is none when there is no default, or the only default is inactive', () => {
    expect(defaultFlowStatus([flow('a', {})]).kind).toBe('none');
    expect(defaultFlowStatus([flow('a', { isDefault: true, active: false })]).kind).toBe('none');
  });
  it('reports multiple defaults and the one that wins', () => {
    const status = defaultFlowStatus([
      flow('old', { isDefault: true }, 1),
      flow('new', { isDefault: true }, 2),
      flow('off', { isDefault: true, active: false }, 9),
    ]);
    expect(status.kind).toBe('multiple');
    if (status.kind === 'multiple') {
      expect(status.winnerId).toBe('new');
      expect(status.flagged).toHaveLength(3);
    }
  });
  it('lets priority beat recency', () => {
    const status = defaultFlowStatus([
      flow('a', { isDefault: true, priority: 5 }, 1),
      flow('b', { isDefault: true }, 9),
    ]);
    expect(status.kind === 'multiple' && status.winnerId).toBe('a');
  });
});
