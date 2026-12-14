import type { BuilderProductContent } from '@goldenhippo/builder-shared-schemas';
import type { BuilderProductGroupContent } from '@goldenhippo/builder-cart-schemas';
import { localize } from './localization';

/** A single row in the Product Configuration list: a product or a group. */
export type ProductListItem =
  | { kind: 'product'; item: BuilderProductContent }
  | { kind: 'group'; item: BuilderProductGroupContent };

/** Lowercase and strip non-alphanumerics for case/punctuation-insensitive search. */
export const normalize = (v: string): string => v.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Default-locale display name, falling back to internal name then a placeholder. */
export const itemDisplayName = (li: ProductListItem): string => {
  const data = li.item.data;
  const display = localize<string>(data?.displayName);
  const fallback = li.kind === 'group' ? '(Untitled group)' : '(Untitled product)';
  return display || data?.name || fallback;
};

/** Internal (non-localized) name, or '' when unset. */
export const itemInternalName = (li: ProductListItem): string => li.item.data?.name ?? '';

/**
 * Whether the item is hidden for the Default locale. Product `hidden` is
 * localized; group `hidden` is a plain boolean (which `localize` passes through).
 */
export const isItemHidden = (li: ProductListItem): boolean => localize<boolean>(li.item.data?.hidden) === true;

/** Number of products in a group; 0 for a product (no such field). */
export const groupProductCount = (li: ProductListItem): number =>
  li.kind === 'group' ? (li.item.data?.products?.length ?? 0) : 0;

/** The ids of every product referenced by any group — these are shown nested, not top-level. */
export const getGroupedProductIds = (groups: BuilderProductGroupContent[]): Set<string> => {
  const ids = new Set<string>();
  for (const group of groups) {
    for (const entry of group.data?.products ?? []) {
      const id = entry?.product?.id;
      if (id) ids.add(id);
    }
  }
  return ids;
};

/** Groups whose `products[]` reference the product. */
export const groupsContainingProduct = (
  groups: BuilderProductGroupContent[],
  productId: string,
): BuilderProductGroupContent[] =>
  groups.filter((g) => (g.data?.products ?? []).some((entry) => entry?.product?.id === productId));

/**
 * Other products currently marked `isGroupDefault` in any of these groups:
 * the ones that lose the flag when `productId` becomes the default. Each
 * product appears once, with every shared group it is the default of.
 */
export const otherGroupDefaults = (
  productId: string,
  memberGroups: BuilderProductGroupContent[],
  productsById: Map<string, BuilderProductContent>,
): { product: BuilderProductContent; groups: BuilderProductGroupContent[] }[] => {
  const found = new Map<string, { product: BuilderProductContent; groups: BuilderProductGroupContent[] }>();
  for (const group of memberGroups) {
    for (const child of resolveGroupChildren(group, productsById)) {
      if (!child.id || child.id === productId || child.data?.isGroupDefault !== true) continue;
      const hit = found.get(child.id) ?? { product: child, groups: [] };
      hit.groups.push(group);
      found.set(child.id, hit);
    }
  }
  return [...found.values()];
};

/**
 * The `isGroupDefault` writes for making `productId` the default (or not).
 * The flag lives on the product, so it is exclusive across *every* group the
 * product belongs to: becoming default clears the current default in each of
 * them. Turn-offs come first so a partial failure leaves no default rather
 * than two. Turning off only touches the product itself.
 */
export const planGroupDefaultChange = (
  productId: string,
  makeDefault: boolean,
  groups: BuilderProductGroupContent[],
  productsById: Map<string, BuilderProductContent>,
): { id: string; isGroupDefault: boolean }[] => {
  if (!makeDefault) return [{ id: productId, isGroupDefault: false }];
  const displaced = otherGroupDefaults(productId, groupsContainingProduct(groups, productId), productsById);
  return [
    ...displaced.map(({ product }) => ({ id: product.id!, isGroupDefault: false })),
    { id: productId, isGroupDefault: true },
  ];
};

/**
 * Products still flagged `isGroupDefault` that belong to no group, e.g. a
 * default that was later removed from its group in Builder (group membership
 * is edited there, so the plugin can't clear the flag at that moment).
 */
export const staleGroupDefaultIds = (
  products: BuilderProductContent[],
  groups: BuilderProductGroupContent[],
): Set<string> => {
  const grouped = getGroupedProductIds(groups);
  return new Set(
    products.filter((p) => p.id && p.data?.isGroupDefault === true && !grouped.has(p.id)).map((p) => p.id as string),
  );
};

/** How many of a group's products are flagged `isGroupDefault`; more than one is a conflict. */
export const groupDefaultCount = (
  group: BuilderProductGroupContent,
  productsById: Map<string, BuilderProductContent>,
): number => resolveGroupChildren(group, productsById).filter((p) => p.data?.isGroupDefault === true).length;

/**
 * Resolve a group's product references (in authored order) to full product
 * entries. Prefers the separately-fetched product (so taxonomy/labels resolve);
 * falls back to the reference's embedded `value.data` when the product wasn't
 * fetched; skips references that resolve to neither.
 */
export const resolveGroupChildren = (
  group: BuilderProductGroupContent,
  productsById: Map<string, BuilderProductContent>,
): BuilderProductContent[] => {
  const children: BuilderProductContent[] = [];
  for (const entry of group.data?.products ?? []) {
    const ref = entry?.product;
    const id = ref?.id;
    if (!id) continue;
    const found = productsById.get(id);
    if (found) {
      children.push(found);
    } else if (ref?.value?.data) {
      children.push({ id: ref.value.id ?? id, data: ref.value.data } as BuilderProductContent);
    }
  }
  return children;
};

/**
 * Product taxonomies the list can filter by. Each is a localized list of
 * references on the product: `data[field][].[refKey]` → `{ id }`. Adding a
 * taxonomy means adding an entry here (plus its UI entry in the page).
 */
export const TAXONOMY_FIELDS = {
  tag: { field: 'tags', refKey: 'tag' },
  category: { field: 'categories', refKey: 'category' },
  ingredient: { field: 'ingredients', refKey: 'ingredient' },
  useCase: { field: 'useCases', refKey: 'useCase' },
} as const satisfies Record<string, { field: keyof NonNullable<BuilderProductContent['data']>; refKey: string }>;

export type Taxonomy = keyof typeof TAXONOMY_FIELDS;

export const TAXONOMIES = Object.keys(TAXONOMY_FIELDS) as Taxonomy[];

/** What the list shows, picked from the page header counts. */
export type ListFilter =
  | { kind: 'all' }
  | { kind: 'products' }
  | { kind: 'groups' }
  | { kind: 'taxonomy'; taxonomy: Taxonomy; id: string };

export const ALL_ITEMS: ListFilter = { kind: 'all' };

/** Ids a product references for a taxonomy, Default locale (the reference list is itself localized). */
export const productTaxonomyIds = (product: BuilderProductContent, taxonomy: Taxonomy): string[] => {
  const { field, refKey } = TAXONOMY_FIELDS[taxonomy];
  const refs = localize<Array<Record<string, { id?: string } | undefined>>>(product.data?.[field]) ?? [];
  return refs.map((ref) => ref?.[refKey]?.id).filter((id): id is string => Boolean(id));
};

/** How many products reference each entry of a taxonomy (Default locale), keyed by entry id. */
export const countProductsByTaxonomy = (products: BuilderProductContent[], taxonomy: Taxonomy): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const product of products) {
    for (const id of new Set(productTaxonomyIds(product, taxonomy))) counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
};

const byDisplayName = (a: ProductListItem, b: ProductListItem): number =>
  itemDisplayName(a).localeCompare(itemDisplayName(b), undefined, { sensitivity: 'base' });

const asProducts = (products: BuilderProductContent[]): ProductListItem[] =>
  products.map((item): ProductListItem => ({ kind: 'product', item }));

const asGroups = (groups: BuilderProductGroupContent[]): ProductListItem[] =>
  groups.map((item): ProductListItem => ({ kind: 'group', item }));

/**
 * Top-level list items for a filter, sorted case-insensitively by display name.
 * - all: groups plus *ungrouped* products (grouped ones render nested under their group)
 * - products: every product, flat, grouped ones included
 * - groups: only groups (their products still render nested)
 * - taxonomy: every product referencing that tag/category/ingredient/use case, flat
 */
export const buildListItems = (
  products: BuilderProductContent[],
  groups: BuilderProductGroupContent[],
  filter: ListFilter = ALL_ITEMS,
): ProductListItem[] => {
  let items: ProductListItem[];
  switch (filter.kind) {
    case 'products':
      items = asProducts(products);
      break;
    case 'groups':
      items = asGroups(groups);
      break;
    case 'taxonomy':
      items = asProducts(products.filter((p) => productTaxonomyIds(p, filter.taxonomy).includes(filter.id)));
      break;
    case 'all': {
      const groupedIds = getGroupedProductIds(groups);
      const ungrouped = products.filter((p) => !(p.id != null && groupedIds.has(p.id)));
      items = [...asProducts(ungrouped), ...asGroups(groups)];
      break;
    }
  }
  return items.sort(byDisplayName);
};

/**
 * Filter top-level items by search query against display + internal name. A
 * group is also kept when any of its nested child products match, so grouped
 * products stay findable. Empty query returns all.
 */
export const filterListItems = (
  items: ProductListItem[],
  query: string,
  productsById: Map<string, BuilderProductContent>,
): ProductListItem[] => {
  const q = normalize(query.trim());
  if (!q) return items;
  const matches = (li: ProductListItem): boolean =>
    normalize(`${itemDisplayName(li)} ${itemInternalName(li)}`).includes(q);
  return items.filter((li) => {
    if (matches(li)) return true;
    if (li.kind !== 'group') return false;
    return resolveGroupChildren(li.item, productsById).some((child) => matches({ kind: 'product', item: child }));
  });
};
