import React, { useCallback, useEffect, useMemo } from 'react';
import { useLocalStore, useObserver } from 'mobx-react';
import { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import { applyPatchLocally, buildVariationData, syncVariationsShared } from '../split-test-writes';
import { clearDefaultFlag, flaggedDefaults } from '../default-flow';
import { ExtendedApplicationContext } from '../../../interfaces/application-context.interface';
import BuilderApi from '@services/builder-api';
import UserManagementService from '@services/user-management';
import { resolveCurrentUserTabLevel } from '@services/tab-access';
import { offerFlowStore } from '../offer-flow.store';
import { offerTemplateStore } from '../offer-template.store';
import { offerStore } from '../offer.store';
import { productStore } from '../../product-config/product-data.store';
import FlowSettingsBar from './flow-settings';
import FlowTargeting from './flow-targeting';
import FlowAudience from './flow-audience';
import FlowSteps from './flow-steps';

interface OfferFlowEditorProps {
  context: ExtendedApplicationContext;
  flow: BuilderOfferFlowContent;
  /** When set, edits this split test variation's steps instead of the flow itself. */
  variantId?: string | null;
  onBack: () => void;
}

const OfferFlowEditor: React.FC<OfferFlowEditorProps> = ({ context, flow, variantId, onBack }) => {
  const api = useMemo(() => new BuilderApi(context), [context]);
  const editUrl = useMemo(() => UserManagementService.getUserDetails(context).editUrl, [context]);

  // A local editable draft of the flow's data. Cloned so edits don't touch the shared
  // store until Save, then persisted whole (settings, targeting, audience, and steps).
  const variation = variantId
    ? ((flow as any).variations?.[variantId] as { name?: string; data?: any } | undefined)
    : undefined;
  const isVariant = Boolean(variantId && variation);
  // A running split test is served live, so it's read-only until paused.
  const testRunning = flow.data?.splitTest?.status === 'running';

  const store = useLocalStore(() => ({
    // A variant edits its own copy; shared fields shown alongside come from the base flow and stay locked.
    // Only steps and step target are the variant's own. Everything else is read from the base flow, so stale copies
    // of shared fields left on the variation (e.g. an old default flag) never show up here.
    data: JSON.parse(
      JSON.stringify(
        isVariant
          ? {
              ...(flow.data ?? {}),
              steps: variation?.data?.steps ?? flow.data?.steps ?? [],
              // undefined = inherits the control's step target, null = explicitly cleared.
              stepTarget:
                variation?.data?.stepTarget === undefined
                  ? flow.data?.stepTarget
                  : (variation?.data?.stepTarget ?? undefined),
            }
          : (flow.data ?? {}),
      ),
    ) as Record<string, any>,
    variantName: variation?.name ?? '',
    dirty: false,
    saving: false,
    canWrite: true,
  }));

  useEffect(() => {
    void productStore.ensureLoaded(api);
    void offerTemplateStore.ensureLoaded(api);
    void offerStore.ensureLoaded(context);
    void resolveCurrentUserTabLevel(context, 'gh/offer-config').then((level) => {
      store.canWrite = level === 'write';
    });
  }, [api, context, store]);

  const set = useCallback(
    (key: string, value: unknown) => {
      store.data[key] = value;
      store.dirty = true;
    },
    [store],
  );

  const markDirty = useCallback(() => {
    store.dirty = true;
  }, [store]);

  const save = useCallback(async () => {
    if (!store.canWrite || !flow.id || !store.dirty) return;
    store.saving = true;
    try {
      const clean = JSON.parse(JSON.stringify(store.data));
      if (isVariant && variantId) {
        // Only the variant-controlled fields are stored. null (not undefined) means "explicitly cleared", so the
        // variant doesn't silently fall back to the control's step target.
        const patch = buildVariationData(flow, variantId, {
          steps: clean.steps ?? [],
          stepTarget: clean.stepTarget ?? null,
        });
        const name = store.variantName.trim();
        if (name && patch.variations?.[variantId]) patch.variations[variantId].name = name;
        await api.patchOfferFlow(flow.id, patch);
        offerFlowStore.upsert(applyPatchLocally(flow, patch));
      } else {
        // Variation copies of the shared fields are refreshed alongside, so they never show stale targeting.
        const variations = syncVariationsShared(flow, clean);
        if (variations) {
          const patch = { data: clean, variations };
          await api.patchOfferFlow(flow.id, patch);
          offerFlowStore.upsert(applyPatchLocally(flow, patch));
        } else {
          await api.saveOfferFlow(flow.id, clean);
          offerFlowStore.upsert({ ...flow, data: clean } as BuilderOfferFlowContent);
        }
        // Promoting this flow to default demotes the current one(s), so there is only ever one default.
        if (clean.isDefault === true) {
          const others = flaggedDefaults(offerFlowStore.items).filter((f) => f.id !== flow.id);
          for (const other of others) {
            offerFlowStore.upsert(await clearDefaultFlag(api, other));
          }
        }
      }
      store.dirty = false;
      await context.dialogs.alert('Offer flow saved.', 'Success');
    } catch (e) {
      await context.dialogs.alert(`Save failed: ${e instanceof Error ? e.message : String(e)}`, 'Error');
    } finally {
      store.saving = false;
    }
  }, [api, context, flow, store, isVariant, variantId]);

  return useObserver(() => {
    const data = store.data;
    const editable = store.canWrite && !testRunning;
    const otherDefaults = flaggedDefaults(offerFlowStore.items).filter((f) => f.id !== flow.id);
    const wasDefault = flow.data?.isDefault === true;
    // The brand's only default can't be switched off — promote another flow to change it.
    const defaultLockedReason =
      wasDefault && otherDefaults.length === 0
        ? 'This is the brand default. To change it, turn on “Default flow” on another flow.'
        : undefined;
    const promoting = data.isDefault === true && !wasDefault && otherDefaults.length > 0;
    const defaultWithConditions = data.isDefault === true && (data.conditions ?? []).length > 0;

    const saveButton = editable ? (
      <button
        disabled={!store.dirty || store.saving}
        onClick={save}
        className="cursor-pointer rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[#1a1300] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100"
      >
        {store.saving ? 'Saving...' : 'Save'}
      </button>
    ) : (
      <span className="rounded-full bg-[var(--warning)]/15 px-3 py-1.5 text-xs font-medium text-[var(--warning)]">
        {store.canWrite ? 'Locked while running' : 'Read-only access'}
      </span>
    );

    return (
      <div>
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex cursor-pointer items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          All flows
        </button>
        {(flow.data?.splitTest || Object.keys((flow as any).variations ?? {}).length > 0) && (
          <div className="mb-3 text-xs text-[var(--text-secondary)]">
            Split test · {flow.data?.splitTest?.name || flow.data?.name} ›{' '}
            <span className="font-semibold text-[var(--text-primary)]">
              {isVariant ? store.variantName || variation?.name || 'Variant' : 'Control'}
            </span>
          </div>
        )}
        {isVariant && (
          <div className="mb-4 flex items-center gap-3">
            <label className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              Variant name
            </label>
            <input
              type="text"
              maxLength={60}
              value={store.variantName}
              disabled={!editable}
              placeholder="Variant name"
              onChange={(e) => {
                store.variantName = e.target.value;
                store.dirty = true;
              }}
              className="w-64 rounded-lg border border-[var(--border-glass)] bg-[var(--input-bg)] px-3 py-1.5 text-sm font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--accent)] disabled:opacity-60"
            />
          </div>
        )}

        {/* settings bar */}
        <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-[var(--border-glass)] pb-5">
          <FlowSettingsBar
            data={data}
            set={set}
            disabled={!editable}
            sharedLocked={isVariant}
            defaultLockedReason={defaultLockedReason}
          />
          <div className="flex-1" />
          {saveButton}
        </div>

        {promoting && (
          <div className="mb-6 rounded-lg border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-4 py-3 text-sm text-[var(--warning)]">
            Saving makes this the brand default and removes the default flag from{' '}
            {otherDefaults.map((f) => f.data?.name || 'Untitled flow').join(', ')}.
          </div>
        )}
        {defaultWithConditions && !isVariant && (
          <div className="mb-6 rounded-lg border border-[var(--border-glass)] bg-[var(--bg-glass)] px-4 py-3 text-sm text-[var(--text-secondary)]">
            This default flow also has targeting conditions, so it does two jobs: it competes for orders that match its
            products like any conditional flow, and it's the fallback when no flow matches.
          </div>
        )}
        {!store.canWrite && (
          <div className="mb-6 rounded-lg border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-4 py-3 text-sm text-[var(--warning)]">
            You have read-only access to Offer Config. Changes can be viewed but not saved.
          </div>
        )}
        {store.canWrite && testRunning && (
          <div className="mb-6 rounded-lg border border-[var(--warning)]/20 bg-[var(--warning)]/10 px-4 py-3 text-sm text-[var(--warning)]">
            This split test is running, so its flows are read-only. Pause the test from the flow list to edit.
          </div>
        )}
        {isVariant && (
          <div className="mb-6 rounded-lg border border-[var(--border-glass)] bg-[var(--bg-glass)] px-4 py-3 text-sm text-[var(--text-secondary)]">
            Targeting, priority and audience are shared by every variant of this test and can only be changed on the
            control. This variant controls the steps and step target.
          </div>
        )}

        {/* flow-level config, side by side */}
        {/* relative z-20 lifts this row (and its dropdown popups) above the steps section that follows it */}
        <div className="relative z-20 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <FlowTargeting
            data={data}
            products={productStore.items}
            productsLoading={productStore.loading}
            productsError={productStore.error}
            markDirty={markDirty}
            disabled={!editable || isVariant}
          />
          <FlowAudience data={data} set={set} disabled={!editable || isVariant} />
        </div>

        {/* step sequence */}
        <div className="mt-6">
          <FlowSteps
            data={data}
            templates={offerTemplateStore.items}
            offers={offerStore.offers}
            offersLoading={offerStore.loading}
            offersError={offerStore.error}
            editUrl={editUrl}
            markDirty={markDirty}
            disabled={!editable}
          />
        </div>
      </div>
    );
  });
};

export default OfferFlowEditor;
