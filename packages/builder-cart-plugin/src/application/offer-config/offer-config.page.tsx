import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react';
import { LoadingSection, PageHeader, Section } from '@goldenhippo/builder-ui';
import { BuilderOfferFlowContent, type OfferFlowSplitTestStatus } from '@goldenhippo/builder-cart-schemas';
import { resolveCurrentUserTabLevel } from '@services/tab-access';
import { ExtendedApplicationContext } from '../../interfaces/application-context.interface';
import BuilderApi from '../../services/builder-api';
import { offerFlowStore } from './offer-flow.store';
import { offerTemplateStore } from './offer-template.store';
import { offerStore } from './offer.store';
import { productStore } from '../product-config/product-data.store';
import OfferFlowList from './components/offer-flow-list';
import OfferFlowEditor from './components/offer-flow-editor';
import ProductPicker from './components/product-picker';
import FlowSimulator from './components/flow-simulator';
import { productRefId } from './refs';
import DefaultFlowBanner from './components/default-flow-banner';
import FlowFilterPills from './components/flow-filter-pills';
import { countSplitTests, matchesFlowFilters, type FlowTypeFilter, type SplitStatusFilter } from './flow-filters';
import { clearDefaultFlag, flaggedDefaults } from './default-flow';
import {
  applyPatchLocally,
  buildAddVariant,
  buildEnd,
  buildRemoveVariant,
  buildRename,
  buildStartDraft,
  buildStatus,
  buildWeights,
  variantRows,
  type SplitTestPatch,
} from './split-test-writes';

interface OfferConfigPageProps {
  context: ExtendedApplicationContext;
}

const SUBTITLE = 'Post-checkout offer flows — the sequence of offers a customer walks through after checkout';

/** True when any of the flow's targeting conditions references the given product entry. */
const flowTargetsProduct = (flow: BuilderOfferFlowContent, productId: string): boolean =>
  (flow.data?.conditions ?? []).some((condition) =>
    (condition.products ?? []).some((p) => productRefId(p) === productId),
  );

const OfferConfigPage: React.FC<OfferConfigPageProps> = observer(({ context }) => {
  const api = useMemo(() => new BuilderApi(context), [context]);

  // View state stays local; the flow data lives in the shared store so it survives tab switches.
  const [activeFlowId, setActiveFlowId] = useState<string | null>(null);
  // Set when editing a split test variation rather than the flow itself (null = the control).
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [acting, setActing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [productFilter, setProductFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<FlowTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<SplitStatusFilter>('any');

  useEffect(() => {
    void offerFlowStore.ensureLoaded(api);
    // Loaded so the list can resolve targeting references to product names, each
    // step's template reference to its offer count, and each step's offers to names.
    void productStore.ensureLoaded(api);
    void offerTemplateStore.ensureLoaded(api);
    void offerStore.ensureLoaded(context);
    void resolveCurrentUserTabLevel(context, 'gh/offer-config').then((level) => setCanWrite(level === 'write'));
  }, [api, context]);

  const openFlow = useCallback((id: string | null) => {
    setActiveVariantId(null);
    setActiveFlowId(id);
  }, []);

  const openVariant = useCallback((id: string, variantId: string | null) => {
    setActiveVariantId(variantId);
    setActiveFlowId(id);
  }, []);

  // Runs one split test write: PATCH Builder, then mirror it into the cached flow so the list updates in place.
  const runSplitWrite = useCallback(
    async (flow: BuilderOfferFlowContent, patch: SplitTestPatch) => {
      if (!flow.id) return;
      setActing(true);
      offerFlowStore.setError(null);
      try {
        await api.patchOfferFlow(flow.id, patch);
        offerFlowStore.upsert(applyPatchLocally(flow, patch));
      } catch (e) {
        offerFlowStore.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setActing(false);
      }
    },
    [api],
  );

  // Repair: keep one flow as the default and clear the flag from every other flagged flow.
  const handleKeepDefault = useCallback(
    async (keepId: string) => {
      setActing(true);
      offerFlowStore.setError(null);
      try {
        for (const other of flaggedDefaults(offerFlowStore.items).filter((f) => f.id !== keepId)) {
          offerFlowStore.upsert(await clearDefaultFlag(api, other));
        }
      } catch (e) {
        offerFlowStore.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setActing(false);
      }
    },
    [api],
  );

  const handleDraftSplitTest = useCallback(
    (flow: BuilderOfferFlowContent) =>
      runSplitWrite(flow, buildStartDraft(flow, `${flow.data?.name ?? 'Flow'} split test`)),
    [runSplitWrite],
  );
  const handleAddVariant = useCallback(
    (flow: BuilderOfferFlowContent) =>
      runSplitWrite(flow, buildAddVariant(flow, `Variant ${String.fromCharCode(65 + variantRows(flow).length)}`)),
    [runSplitWrite],
  );
  const handleRemoveVariant = useCallback(
    (flow: BuilderOfferFlowContent, variantId: string) => runSplitWrite(flow, buildRemoveVariant(flow, variantId)),
    [runSplitWrite],
  );
  const handleRenameVariant = useCallback(
    (flow: BuilderOfferFlowContent, variantId: string, name: string) =>
      runSplitWrite(flow, buildRename(flow, variantId, name)),
    [runSplitWrite],
  );
  const handleSaveWeights = useCallback(
    (flow: BuilderOfferFlowContent, percents: Record<string, number>) =>
      runSplitWrite(flow, buildWeights(flow, percents)),
    [runSplitWrite],
  );
  const handleSetStatus = useCallback(
    (flow: BuilderOfferFlowContent, status: OfferFlowSplitTestStatus) => runSplitWrite(flow, buildStatus(flow, status)),
    [runSplitWrite],
  );
  const handleEnd = useCallback(
    (flow: BuilderOfferFlowContent, winnerId: string) => runSplitWrite(flow, buildEnd(flow, winnerId)),
    [runSplitWrite],
  );

  const createFlow = useCallback(
    async (name: string, conditions: NonNullable<BuilderOfferFlowContent['data']>['conditions'] = []) => {
      setCreating(true);
      offerFlowStore.setError(null);
      try {
        const created = await api.createOfferFlow(name, conditions);
        offerFlowStore.prepend(created as BuilderOfferFlowContent);
        if (created.id) openFlow(created.id);
      } catch (e) {
        offerFlowStore.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setCreating(false);
      }
    },
    [api, openFlow],
  );
  const handleCreate = useCallback(() => createFlow('New Offer Flow'), [createFlow]);

  const handleDuplicate = useCallback(
    async (flow: BuilderOfferFlowContent) => {
      setCreating(true);
      offerFlowStore.setError(null);
      try {
        const taken = new Set(offerFlowStore.items.map((f) => f.data?.name).filter(Boolean));
        const base = flow.data?.name || 'Untitled flow';
        let name = `${base} (copy)`;
        for (let n = 2; taken.has(name); n += 1) name = `${base} (copy ${n})`;
        const created = await api.duplicateOfferFlow(flow, name);
        offerFlowStore.prepend(created as BuilderOfferFlowContent);
        if (created.id) openFlow(created.id);
      } catch (e) {
        offerFlowStore.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setCreating(false);
      }
    },
    [api, openFlow],
  );

  const { items: flows, loading, refreshing, error } = offerFlowStore;

  if (loading && flows.length === 0) {
    return (
      <div>
        <PageHeader title="Offer Config" subtitle={SUBTITLE} />
        <LoadingSection />
      </div>
    );
  }

  if (error && flows.length === 0) {
    return (
      <div>
        <PageHeader title="Offer Config" subtitle={SUBTITLE} />
        <Section title="Failed to load offer flows" variant="danger">
          <div className="break-all rounded-lg bg-[var(--error)]/10 px-4 py-3 text-sm text-[var(--error)]">{error}</div>
        </Section>
      </div>
    );
  }

  const activeFlow = offerFlowStore.getById(activeFlowId);
  if (activeFlow) {
    return (
      <OfferFlowEditor
        key={`${activeFlow.id}:${activeVariantId ?? 'control'}`}
        context={context}
        flow={activeFlow}
        variantId={activeVariantId}
        onBack={() => openFlow(null)}
      />
    );
  }

  const actions = (
    <div className="flex items-center gap-2">
      <button
        onClick={() => offerFlowStore.refresh(api)}
        disabled={refreshing}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-glass)] bg-[var(--bg-glass)] px-3 py-1.5 text-xs font-medium cursor-pointer text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-glass-hover)] disabled:cursor-not-allowed disabled:opacity-40"
        title="Re-fetch offer flows from Builder.io (cache-busted)"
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
          <path d="M21 21v-5h-5" />
        </svg>
        {refreshing ? 'Refreshing...' : 'Refresh'}
      </button>
      <button
        onClick={handleCreate}
        disabled={creating}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold cursor-pointer text-[#1a1300] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        title="Create a new offer flow"
      >
        {creating ? 'Creating...' : '+ New flow'}
      </button>
    </div>
  );

  const total = flows.length;
  const splitCounts = countSplitTests(flows);
  const filtersActive = Boolean(productFilter) || typeFilter !== 'all';
  const filteredFlows = flows.filter(
    (flow) =>
      (!productFilter || flowTargetsProduct(flow, productFilter)) && matchesFlowFilters(flow, typeFilter, statusFilter),
  );
  const clearFilters = () => {
    setProductFilter('');
    setTypeFilter('all');
    setStatusFilter('any');
  };

  return (
    <div>
      <PageHeader
        title="Offer Config"
        subtitle={
          filtersActive ? `${filteredFlows.length} of ${total} flows` : `${total} flow${total === 1 ? '' : 's'}`
        }
        actions={actions}
      />
      {error && (
        <div className="mb-4 break-all rounded-lg bg-[var(--error)]/10 px-4 py-3 text-sm text-[var(--error)]">
          {error}
        </div>
      )}
      <DefaultFlowBanner flows={flows} canWrite={canWrite} busy={acting} onKeep={handleKeepDefault} onOpen={openFlow} />
      {total > 0 && (
        <FlowSimulator
          flows={flows}
          products={productStore.items}
          productsLoading={productStore.loading}
          productsError={productStore.error}
          onOpenFlow={openFlow}
          onCreateFromCart={createFlow}
        />
      )}
      {total > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3">
            <span className="shrink-0 text-xs font-medium text-[var(--text-secondary)]">Filter by product</span>
            <div className="w-72">
              <ProductPicker
                products={productStore.items}
                valueId={productFilter}
                onSelect={setProductFilter}
                loading={productStore.loading}
                error={productStore.error}
              />
            </div>
          </div>
          <FlowFilterPills
            totalFlows={total}
            counts={splitCounts}
            type={typeFilter}
            status={statusFilter}
            onType={setTypeFilter}
            onStatus={setStatusFilter}
          />
        </div>
      )}
      {filtersActive && filteredFlows.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-glass)] bg-[var(--bg-glass)] px-4 py-10 text-center text-sm text-[var(--text-secondary)]">
          No flows match these filters.{' '}
          <button
            type="button"
            onClick={clearFilters}
            className="cursor-pointer font-semibold text-[var(--accent)] hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <OfferFlowList
          flows={filteredFlows}
          products={productStore.items}
          templates={offerTemplateStore.items}
          offers={offerStore.offers}
          onSelect={openFlow}
          onCreate={handleCreate}
          onDuplicate={handleDuplicate}
          canWrite={canWrite}
          busy={acting}
          onDraftSplitTest={handleDraftSplitTest}
          onEditVariant={openVariant}
          onSaveWeights={handleSaveWeights}
          onAddVariant={handleAddVariant}
          onRemoveVariant={handleRemoveVariant}
          onRenameVariant={handleRenameVariant}
          onSetStatus={handleSetStatus}
          onEnd={handleEnd}
        />
      )}
    </div>
  );
});

OfferConfigPage.displayName = 'OfferConfigPage';

export default OfferConfigPage;
