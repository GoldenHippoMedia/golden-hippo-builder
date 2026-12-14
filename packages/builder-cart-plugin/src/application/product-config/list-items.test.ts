import { describe, it, expect } from 'vitest';
import type { BuilderProductContent } from '@goldenhippo/builder-shared-schemas';
import {
  buildListItems,
  countProductsByTaxonomy,
  groupsContainingProduct,
  otherGroupDefaults,
  productTaxonomyIds,
  filterListItems,
  getGroupedProductIds,
  groupProductCount,
  isItemHidden,
  itemDisplayName,
  resolveGroupChildren,
  planGroupDefaultChange,
  staleGroupDefaultIds,
  groupDefaultCount,
  type ProductListItem,
} from './list-items';

// Builder LocalizedValue wrapper (Default slice only).
const LV = (v: unknown) => ({ '@type': '@builder.io/core:LocalizedValue', Default: v });

const product = (data: Record<string, unknown> = {}, id = 'p'): any => ({ id, data });
const group = (data: Record<string, unknown> = {}, id = 'g'): any => ({ id, data });

/** A group's `products[]` entry referencing a product by id (optionally embedded). */
const ref = (id: string, embedded?: Record<string, unknown>): any => ({
  product: embedded ? { id, value: { id, data: embedded } } : { id },
});

/** Build a Map<id, product> from product entries, as the list component does. */
const byId = (products: any[]): Map<string, BuilderProductContent> => new Map(products.map((p) => [p.id, p]));

describe('itemDisplayName', () => {
  it('resolves the Default-locale displayName', () => {
    expect(itemDisplayName({ kind: 'product', item: product({ displayName: LV('Salmon Oil') }) })).toBe('Salmon Oil');
  });

  it('falls back to internal name then a kind-specific placeholder', () => {
    expect(itemDisplayName({ kind: 'product', item: product({ name: 'internal' }) })).toBe('internal');
    expect(itemDisplayName({ kind: 'group', item: group({}) })).toBe('(Untitled group)');
    expect(itemDisplayName({ kind: 'product', item: product({}) })).toBe('(Untitled product)');
  });
});

describe('isItemHidden', () => {
  it('reads a product localized hidden (Default slice)', () => {
    expect(isItemHidden({ kind: 'product', item: product({ hidden: LV(true) }) })).toBe(true);
    expect(isItemHidden({ kind: 'product', item: product({ hidden: LV(false) }) })).toBe(false);
    expect(isItemHidden({ kind: 'product', item: product({}) })).toBe(false);
  });

  it('reads a group plain boolean hidden', () => {
    expect(isItemHidden({ kind: 'group', item: group({ hidden: true }) })).toBe(true);
    expect(isItemHidden({ kind: 'group', item: group({ hidden: false }) })).toBe(false);
  });
});

describe('groupProductCount', () => {
  it('counts a group products and returns 0 for products', () => {
    expect(groupProductCount({ kind: 'group', item: group({ products: [{}, {}, {}] }) })).toBe(3);
    expect(groupProductCount({ kind: 'group', item: group({}) })).toBe(0);
    expect(groupProductCount({ kind: 'product', item: product({ displayName: LV('x') }) })).toBe(0);
  });
});

describe('getGroupedProductIds', () => {
  it('collects every product id referenced across groups', () => {
    const groups = [
      group({ products: [ref('p1'), ref('p2')] }, 'g1'),
      group({ products: [ref('p2'), ref('p3')] }, 'g2'),
      group({}, 'g3'),
    ];
    expect(getGroupedProductIds(groups)).toEqual(new Set(['p1', 'p2', 'p3']));
  });
});

describe('resolveGroupChildren', () => {
  it('resolves references to fetched products in authored order', () => {
    const p1 = product({ displayName: LV('One') }, 'p1');
    const p2 = product({ displayName: LV('Two') }, 'p2');
    const g = group({ products: [ref('p2'), ref('p1')] });
    expect(resolveGroupChildren(g, byId([p1, p2])).map((p) => p.id)).toEqual(['p2', 'p1']);
  });

  it('falls back to the embedded value.data when the product was not fetched', () => {
    const g = group({ products: [ref('p9', { displayName: LV('Embedded') })] });
    const children = resolveGroupChildren(g, byId([]));
    expect(children).toHaveLength(1);
    expect(itemDisplayName({ kind: 'product', item: children[0] })).toBe('Embedded');
  });

  it('skips references that resolve to neither a fetched nor embedded product', () => {
    const g = group({ products: [ref('missing'), { product: {} }] });
    expect(resolveGroupChildren(g, byId([]))).toHaveLength(0);
  });
});

describe('buildListItems', () => {
  it('interleaves ungrouped products and groups sorted case-insensitively by display name', () => {
    const products = [product({ displayName: LV('Gamma') }, 'p1'), product({ displayName: LV('alpha') }, 'p2')];
    const groups = [group({ displayName: LV('Beta') }, 'g1')];
    const result = buildListItems(products, groups);
    expect(result.map((li) => `${li.kind}:${li.item.id}`)).toEqual(['product:p2', 'group:g1', 'product:p1']);
  });

  it('excludes products referenced by a group from the top level', () => {
    const products = [product({ displayName: LV('Grouped') }, 'p1'), product({ displayName: LV('Loose') }, 'p2')];
    const groups = [group({ displayName: LV('Pack'), products: [ref('p1')] }, 'g1')];
    const result = buildListItems(products, groups);
    // p1 ('Grouped') is excluded; 'Loose' sorts before 'Pack'.
    expect(result.map((li) => `${li.kind}:${li.item.id}`)).toEqual(['product:p2', 'group:g1']);
  });
});

describe('filterListItems', () => {
  const p1 = product({ displayName: LV('Salmon Oil'), name: 'salmon-internal' }, 'p1');
  const child = product({ displayName: LV('Chicken Flavor'), name: 'chicken-internal' }, 'c1');
  const items: ProductListItem[] = [
    { kind: 'product', item: p1 },
    { kind: 'group', item: group({ displayName: LV('Flavor Pack'), name: 'flavor-grp', products: [ref('c1')] }, 'g1') },
  ];
  const products = byId([p1, child]);

  it('returns all items for an empty query', () => {
    expect(filterListItems(items, '   ', products)).toHaveLength(2);
  });

  it('matches on display name (punctuation-insensitive)', () => {
    expect(filterListItems(items, 'salmon oil', products).map((li) => li.item.id)).toEqual(['p1']);
  });

  it('matches on internal name', () => {
    expect(filterListItems(items, 'flavor-grp', products).map((li) => li.item.id)).toEqual(['g1']);
  });

  it('keeps a group when a nested child product matches', () => {
    expect(filterListItems(items, 'chicken flavor', products).map((li) => li.item.id)).toEqual(['g1']);
  });
});

describe('buildListItems filters', () => {
  const tagRef = (id: string) => ({ tag: { id } });
  const a = product({ displayName: LV('Apple'), tags: LV([tagRef('t1')]) }, 'a');
  const b = product({ displayName: LV('Berry'), tags: LV([tagRef('t1'), tagRef('t2')]) }, 'b');
  const c = product({ displayName: LV('Cherry'), categories: LV([{ category: { id: 'c1' } }]) }, 'c');
  const g = group({ displayName: LV('Flavors'), products: [ref('a'), ref('b')] }, 'g');
  const names = (items: ProductListItem[]) => items.map(itemDisplayName);

  it('all: groups plus ungrouped products', () => {
    expect(names(buildListItems([a, b, c], [g], { kind: 'all' }))).toEqual(['Cherry', 'Flavors']);
  });

  it('products: every product flat, grouped ones included', () => {
    expect(names(buildListItems([a, b, c], [g], { kind: 'products' }))).toEqual(['Apple', 'Berry', 'Cherry']);
  });

  it('groups: only groups', () => {
    expect(names(buildListItems([a, b, c], [g], { kind: 'groups' }))).toEqual(['Flavors']);
  });

  it('taxonomy: products referencing that entry, flat', () => {
    expect(names(buildListItems([a, b, c], [g], { kind: 'taxonomy', taxonomy: 'tag', id: 't2' }))).toEqual(['Berry']);
    expect(names(buildListItems([a, b, c], [g], { kind: 'taxonomy', taxonomy: 'tag', id: 't1' }))).toEqual([
      'Apple',
      'Berry',
    ]);
    expect(names(buildListItems([a, b, c], [g], { kind: 'taxonomy', taxonomy: 'category', id: 'c1' }))).toEqual([
      'Cherry',
    ]);
  });

  it('countProductsByTaxonomy counts each product once per entry', () => {
    const dup = product({ tags: LV([tagRef('t1'), tagRef('t1')]) }, 'd');
    const counts = countProductsByTaxonomy([a, b, c, dup], 'tag');
    expect(counts.get('t1')).toBe(3);
    expect(counts.get('t2')).toBe(1);
  });

  it('productTaxonomyIds reads each taxonomy from its own field and ref key', () => {
    const p = product(
      {
        categories: LV([{ category: { id: 'c1' } }]),
        ingredients: LV([{ ingredient: { id: 'i1' } }, { ingredient: { id: 'i2' } }]),
        useCases: LV([{ useCase: { id: 'u1' } }]),
      },
      'p',
    );
    expect(productTaxonomyIds(p, 'category')).toEqual(['c1']);
    expect(productTaxonomyIds(p, 'ingredient')).toEqual(['i1', 'i2']);
    expect(productTaxonomyIds(p, 'useCase')).toEqual(['u1']);
    expect(productTaxonomyIds(p, 'tag')).toEqual([]);
  });
});

describe('group default helpers', () => {
  const a = product({ isGroupDefault: true }, 'a');
  const b = product({}, 'b');
  const c = product({ isGroupDefault: true }, 'c');
  const g1 = group({ products: [ref('a'), ref('b')] }, 'g1');
  const g2 = group({ products: [ref('b'), ref('c')] }, 'g2');
  const g3 = group({ products: [ref('c')] }, 'g3');

  it('groupsContainingProduct finds every group referencing the product', () => {
    expect(groupsContainingProduct([g1, g2, g3], 'b').map((g) => g.id)).toEqual(['g1', 'g2']);
    expect(groupsContainingProduct([g1, g2, g3], 'x')).toEqual([]);
  });

  it('otherGroupDefaults lists the defaults a product would displace, across all its groups', () => {
    const result = otherGroupDefaults('b', [g1, g2], byId([a, b, c]));
    expect(result.map((r) => [r.product.id, r.groups.map((g) => g.id)])).toEqual([
      ['a', ['g1']],
      ['c', ['g2']],
    ]);
  });

  it('otherGroupDefaults ignores the product itself and groups it shares once per product', () => {
    const shared = group({ products: [ref('a'), ref('c')] }, 'g4');
    const result = otherGroupDefaults('a', [g1, shared], byId([a, b, c]));
    expect(result.map((r) => [r.product.id, r.groups.map((g) => g.id)])).toEqual([['c', ['g4']]]);
  });

  it('planGroupDefaultChange clears the current default in every group the product is in, then sets it', () => {
    expect(planGroupDefaultChange('b', true, [g1, g2, g3], byId([a, b, c]))).toEqual([
      { id: 'a', isGroupDefault: false },
      { id: 'c', isGroupDefault: false },
      { id: 'b', isGroupDefault: true },
    ]);
  });

  it('planGroupDefaultChange leaves groups the product is not in alone', () => {
    // c is default in g2 and g3; making a default (only in g1) must not touch c.
    expect(planGroupDefaultChange('a', true, [g1, g2, g3], byId([a, b, c]))).toEqual([
      { id: 'a', isGroupDefault: true },
    ]);
  });

  it('planGroupDefaultChange only clears the product itself when turning it off', () => {
    expect(planGroupDefaultChange('a', false, [g1, g2, g3], byId([a, b, c]))).toEqual([
      { id: 'a', isGroupDefault: false },
    ]);
  });
});

describe('group default health checks', () => {
  const inGroup = product({ isGroupDefault: true }, 'in-group');
  const orphan = product({ isGroupDefault: true }, 'orphan');
  const plain = product({}, 'plain');
  const second = product({ isGroupDefault: true }, 'second');
  const g = group({ products: [ref('in-group'), ref('plain')] }, 'g');

  it('staleGroupDefaultIds finds defaults that belong to no group', () => {
    expect([...staleGroupDefaultIds([inGroup, orphan, plain], [g])]).toEqual(['orphan']);
  });

  it('staleGroupDefaultIds is empty when every default is grouped', () => {
    expect(staleGroupDefaultIds([inGroup, plain], [g]).size).toBe(0);
  });

  it('groupDefaultCount counts the defaults in a group, so more than one shows a conflict', () => {
    const conflicted = group({ products: [ref('in-group'), ref('second'), ref('plain')] }, 'c');
    expect(groupDefaultCount(g, byId([inGroup, plain]))).toBe(1);
    expect(groupDefaultCount(conflicted, byId([inGroup, second, plain]))).toBe(2);
    expect(groupDefaultCount(group({ products: [ref('plain')] }), byId([plain]))).toBe(0);
  });
});
