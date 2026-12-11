import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react';
import { LoadingSection, PageHeader, Section } from '@goldenhippo/builder-ui';
import type {
  BuilderProductContent,
  BuilderProductTagContent,
  BuilderProductCategoryContent,
  BuilderIngredientContent,
  BuilderProductUseCaseContent,
} from '@goldenhippo/builder-shared-schemas';
import type { BuilderProductGroupContent } from '@goldenhippo/builder-cart-schemas';
import { ExtendedApplicationContext } from '../../interfaces/application-context.interface';
import BuilderApi from '../../services/builder-api';
import { resolveCurrentUserTabLevel } from '../../services/tab-access';
import ProductList from './components/product-list';
import ProductDetail from './components/product-detail';
import {
  ALL_ITEMS,
  TAXONOMIES,
  countProductsByTaxonomy,
  planGroupDefaultChange,
  type ListFilter,
  type Taxonomy,
} from './list-items';
import { collectLocales, localize } from './localization';
import TaxonomyFilterBar, { type TaxonomyOption } from './components/taxonomy-filter-bar';
import {
  productData,
  productStore,
  productGroupStore,
  productTagStore,
  productCategoryStore,
  productIngredientStore,
  productUseCaseStore,
} from './product-data.store';

/** Header wording per taxonomy; a new taxonomy in TAXONOMY_FIELDS needs an entry here too. */
const TAXONOMY_UI: Record<Taxonomy, { singular: string; plural: string }> = {
  tag: { singular: 'tag', plural: 'tags' },
  category: { singular: 'category', plural: 'categories' },
  ingredient: { singular: 'ingredient', plural: 'ingredients' },
  useCase: { singular: 'use case', plural: 'use cases' },
};

const countLabel = (n: number, singular: string, plural: string): string => `${n} ${n === 1 ? singular : plural}`;

/** A header count that toggles a list filter. */
const CountFilter: React.FC<{ label: string; active: boolean; title: string; onClick: () => void }> = ({
  label,
  active,
  title,
  onClick,
}) => (
  <button
    type="button"
    aria-pressed={active}
    title={active ? 'Click to clear this filter' : title}
    onClick={onClick}
    className={`cursor-pointer rounded px-1 -mx-1 underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--accent)] ${
      active ? 'font-semibold text-[var(--accent)] decoration-solid' : ''
    }`}
  >
    {label}
  </button>
);

interface ProductConfigPageProps {
  context: ExtendedApplicationContext;
}

type View = { kind: 'list' } | { kind: 'detail'; productId: string };

const ProductConfigPage: React.FC<ProductConfigPageProps> = observer(({ context }) => {
  const api = useMemo(() => new BuilderApi(context), [context]);

  const [view, setView] = useState<View>({ kind: 'list' });
  const [canWrite, setCanWrite] = useState(false);
  const [savingDefault, setSavingDefault] = useState(false);
  const [listFilter, setListFilter] = useState<ListFilter>(ALL_ITEMS);
  // Taxonomy whose chip bar is open (it stays open while one of its chips is the active filter).
  const [openTaxonomy, setOpenTaxonomy] = useState<Taxonomy | null>(null);

  useEffect(() => {
    void productData.ensureLoaded(api);
  }, [api]);

  const products: BuilderProductContent[] = productStore.items;
  const groups: BuilderProductGroupContent[] = productGroupStore.items;
  const tags: BuilderProductTagContent[] = productTagStore.items;
  const categories: BuilderProductCategoryContent[] = productCategoryStore.items;
  const ingredients: BuilderIngredientContent[] = productIngredientStore.items;
  const useCases: BuilderProductUseCaseContent[] = productUseCaseStore.items;
  const { loaded, refreshing, error } = productData;

  useEffect(() => {
    let active = true;
    void resolveCurrentUserTabLevel(context, 'gh/product-config').then((level) => {
      if (active) setCanWrite(level === 'write');
    });
    return () => {
      active = false;
    };
  }, [context]);

  const tagsById = useMemo(() => {
    const map = new Map<string, BuilderProductTagContent>();
    tags.forEach((t) => {
      if (t.id) map.set(t.id, t);
    });
    return map;
  }, [tags]);

  const categoriesById = useMemo(() => {
    const map = new Map<string, BuilderProductCategoryContent>();
    categories.forEach((c) => {
      if (c.id) map.set(c.id, c);
    });
    return map;
  }, [categories]);

  const ingredientsById = useMemo(() => {
    const map = new Map<string, BuilderIngredientContent>();
    ingredients.forEach((i) => {
      if (i.id) map.set(i.id, i);
    });
    return map;
  }, [ingredients]);

  const useCasesById = useMemo(() => {
    const map = new Map<string, BuilderProductUseCaseContent>();
    useCases.forEach((u) => {
      if (u.id) map.set(u.id, u);
    });
    return map;
  }, [useCases]);

  const selectedProduct = useMemo(() => {
    if (view.kind !== 'detail') return null;
    return products.find((p) => p.id === view.productId) ?? null;
  }, [view, products]);

  // Locales discovered across all fetched content (Default first).
  const availableLocales = useMemo(
    () => collectLocales([...products, ...groups, ...tags, ...categories, ...ingredients, ...useCases]),
    [products, groups, tags, categories, ingredients, useCases],
  );

  const handleProductSaved = useCallback((updated: BuilderProductContent) => {
    productStore.upsert(updated);
  }, []);

  const productsById = useMemo(() => {
    const map = new Map<string, BuilderProductContent>();
    products.forEach((p) => {
      if (p.id) map.set(p.id, p);
    });
    return map;
  }, [products]);

  // The only place the group default is changed (the detail view shows it read-only).
  const handleSetGroupDefault = useCallback(
    async (productId: string, makeDefault: boolean) => {
      if (!canWrite || savingDefault) return;
      setSavingDefault(true);
      productStore.setError(null);
      try {
        for (const { id, isGroupDefault } of planGroupDefaultChange(productId, makeDefault, groups, productsById)) {
          await api.saveProduct(id, { isGroupDefault });
          const current = productStore.getById(id);
          if (current) {
            productStore.upsert({
              ...current,
              data: { ...current.data, isGroupDefault } as BuilderProductContent['data'],
            });
          }
        }
      } catch (e) {
        productStore.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setSavingDefault(false);
      }
    },
    [api, canWrite, savingDefault, groups, productsById],
  );

  const refreshAction = (
    <button
      onClick={() => productData.refresh(api)}
      disabled={refreshing}
      className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-glass)] bg-[var(--bg-glass)] text-[var(--text-secondary)] cursor-pointer hover:bg-[var(--bg-glass-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-1.5"
      title="Re-fetch products and taxonomy from Builder.io (cache-busted)"
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={refreshing ? 'animate-spin' : ''}
      >
        <path d="M3 12a9 9 0 0 1 15.5-6.4L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.5 6.4L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
      {refreshing ? 'Refreshing...' : 'Refresh'}
    </button>
  );

  // Chip options per taxonomy, from the fetched taxonomy entries.
  const taxonomyOptions = useMemo((): Record<Taxonomy, TaxonomyOption[]> => {
    const toOptions = (entries: { id?: string; name?: string; data?: { name?: unknown } }[]): TaxonomyOption[] =>
      entries
        .filter((e): e is typeof e & { id: string } => Boolean(e.id))
        .map((e) => ({ id: e.id, label: localize<string>(e.data?.name) || e.name || '(Untitled)' }));
    return {
      tag: toOptions(tags),
      category: toOptions(categories),
      ingredient: toOptions(ingredients),
      useCase: toOptions(useCases),
    };
  }, [tags, categories, ingredients, useCases]);

  const activeTaxonomy: Taxonomy | null = openTaxonomy ?? (listFilter.kind === 'taxonomy' ? listFilter.taxonomy : null);

  const taxonomyCounts = useMemo(
    () => (activeTaxonomy ? countProductsByTaxonomy(products, activeTaxonomy) : new Map<string, number>()),
    [products, activeTaxonomy],
  );

  // Header counts double as list filters; clicking one also returns from a detail view.
  const toggleKind = (kind: 'products' | 'groups') => {
    setListFilter((f) => (f.kind === kind ? ALL_ITEMS : { kind }));
    setOpenTaxonomy(null);
    setView({ kind: 'list' });
  };
  // Opens that taxonomy's chip bar (one at a time); clicking the open one closes it and clears its filter.
  const toggleTaxonomy = (taxonomy: Taxonomy) => {
    const closing = activeTaxonomy === taxonomy;
    setOpenTaxonomy(closing ? null : taxonomy);
    setListFilter(ALL_ITEMS);
    setView({ kind: 'list' });
  };

  const subtitle = (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <CountFilter
        label={countLabel(products.length, 'product', 'products')}
        active={listFilter.kind === 'products'}
        title="Show every product, including those in groups"
        onClick={() => toggleKind('products')}
      />
      <span aria-hidden="true">•</span>
      <CountFilter
        label={countLabel(groups.length, 'group', 'groups')}
        active={listFilter.kind === 'groups'}
        title="Show only product groups"
        onClick={() => toggleKind('groups')}
      />
      {TAXONOMIES.map((taxonomy) => {
        const { singular, plural } = TAXONOMY_UI[taxonomy];
        return (
          <React.Fragment key={taxonomy}>
            <span aria-hidden="true">•</span>
            <CountFilter
              label={countLabel(taxonomyOptions[taxonomy].length, singular, plural)}
              active={activeTaxonomy === taxonomy}
              title={`Filter products by ${singular}`}
              onClick={() => toggleTaxonomy(taxonomy)}
            />
          </React.Fragment>
        );
      })}
    </span>
  );

  const header = <PageHeader title="Product Configuration" subtitle={subtitle} actions={refreshAction} />;

  // Only shown once we have data — a failed initial load returns the error screen below instead.
  const errorBanner = error ? (
    <div className="mb-4 break-all rounded-lg bg-[var(--error)]/10 px-4 py-3 text-sm text-[var(--error)]">{error}</div>
  ) : null;

  if (!loaded && error) {
    return (
      <div>
        <PageHeader
          title="Product Configuration"
          subtitle="Manage product tags, categories, ingredients, and use cases"
        />
        <Section title="Failed to load products" variant="danger">
          <div className="text-sm text-[var(--error)] bg-[var(--error)]/10 rounded-lg px-4 py-3 break-all">{error}</div>
        </Section>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div>
        <PageHeader
          title="Product Configuration"
          subtitle="Manage product tags, categories, ingredients, and use cases"
        />
        <LoadingSection />
      </div>
    );
  }

  if (view.kind === 'detail' && selectedProduct) {
    return (
      <div>
        {header}
        {errorBanner}
        <ProductDetail
          product={selectedProduct}
          api={api}
          tags={tags}
          categories={categories}
          ingredients={ingredients}
          useCases={useCases}
          groups={groups}
          locales={availableLocales}
          canWrite={canWrite}
          onBack={() => setView({ kind: 'list' })}
          onShowGroups={() => {
            setListFilter({ kind: 'groups' });
            setOpenTaxonomy(null);
            setView({ kind: 'list' });
          }}
          onSaved={handleProductSaved}
        />
      </div>
    );
  }

  return (
    <div>
      {header}
      {errorBanner}
      {activeTaxonomy && (
        <TaxonomyFilterBar
          taxonomy={activeTaxonomy}
          noun={TAXONOMY_UI[activeTaxonomy].singular}
          options={taxonomyOptions[activeTaxonomy]}
          counts={taxonomyCounts}
          selectedId={listFilter.kind === 'taxonomy' ? listFilter.id : null}
          onSelect={(id) =>
            setListFilter((f) =>
              f.kind === 'taxonomy' && f.taxonomy === activeTaxonomy && f.id === id
                ? ALL_ITEMS
                : { kind: 'taxonomy', taxonomy: activeTaxonomy, id },
            )
          }
          onClear={() => {
            setListFilter(ALL_ITEMS);
            setOpenTaxonomy(null);
          }}
        />
      )}
      <ProductList
        products={products}
        groups={groups}
        tagsById={tagsById}
        categoriesById={categoriesById}
        ingredientsById={ingredientsById}
        useCasesById={useCasesById}
        onSelect={(productId) => setView({ kind: 'detail', productId })}
        filter={listFilter}
        canWrite={canWrite}
        onSetGroupDefault={(productId, makeDefault) => void handleSetGroupDefault(productId, makeDefault)}
        savingDefault={savingDefault}
      />
    </div>
  );
});

ProductConfigPage.displayName = 'ProductConfigPage';

export default ProductConfigPage;
