import React from 'react';
import { EmptyState, StatusBadge } from '@goldenhippo/builder-ui';
import {
  BuilderOfferFlowContent,
  BuilderOfferTemplateContent,
  BuilderProductContent,
  PreviousPurchaseLookback,
  type OfferFlowSplitTestStatus,
} from '@goldenhippo/builder-cart-schemas';
import { type CommerceOffer } from '@services/commerce-api';
import FlowStepStrip, { type FlowStep } from './flow-step-strip';
import SplitTestGroup from './split-test-group';
import { productRefId, templateRefId } from '../refs';

interface OfferFlowListProps {
  flows: BuilderOfferFlowContent[];
  products: BuilderProductContent[];
  templates: BuilderOfferTemplateContent[];
  offers: CommerceOffer[];
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDuplicate: (flow: BuilderOfferFlowContent) => void;
  canWrite: boolean;
  busy: boolean;
  onDraftSplitTest: (flow: BuilderOfferFlowContent) => void;
  onEditVariant: (flowId: string, variantId: string | null) => void;
  onSaveWeights: (flow: BuilderOfferFlowContent, percents: Record<string, number>) => void;
  onAddVariant: (flow: BuilderOfferFlowContent) => void;
  onRemoveVariant: (flow: BuilderOfferFlowContent, variantId: string) => void;
  onSetStatus: (flow: BuilderOfferFlowContent, status: OfferFlowSplitTestStatus) => void;
  onEnd: (flow: BuilderOfferFlowContent, winnerId: string) => void;
}

/** A flow is a split test once it carries our marker or any Builder variations (e.g. created in Builder's UI). */
export const isSplitTestFlow = (flow: BuilderOfferFlowContent): boolean =>
  Boolean(flow.data?.splitTest) || Object.keys((flow as any).variations ?? {}).length > 0;

type Step = FlowStep;

const productRefName = (entry: any): string | undefined => entry?.product?.value?.name;

const byListOrder = (a: BuilderOfferFlowContent, b: BuilderOfferFlowContent): number =>
  Number(b.data?.isDefault ?? false) - Number(a.data?.isDefault ?? false) ||
  (b.data?.priority ?? 0) - (a.data?.priority ?? 0) ||
  (a.data?.name ?? '').localeCompare(b.data?.name ?? '');

const stepLabel = (flow: BuilderOfferFlowContent): string => {
  const total = flow.data?.steps?.length ?? 0;
  const target = flow.data?.stepTarget;
  if (target && target < total) return `Shows ${target} of ${total} steps`;
  return `${total} step${total === 1 ? '' : 's'}`;
};

// "Brand default" when untargeted and default, else the targeted products by name (first two + a count).
const targetingLabel = (flow: BuilderOfferFlowContent, nameById: Map<string, string>): string => {
  const conditions = flow.data?.conditions ?? [];
  // No conditions only means "brand default" when the flow is actually the default; otherwise nothing ever selects it.
  if (conditions.length === 0)
    return flow.data?.isDefault === true ? 'Brand default' : 'No targeting — cannot be reached';

  const names: string[] = [];
  let entries = 0;
  let unresolved = 0;
  for (const condition of conditions) {
    for (const entry of condition.products ?? []) {
      const id = productRefId(entry);
      if (!id) continue;
      entries += 1;
      const name = nameById.get(id) ?? productRefName(entry);
      if (name) {
        if (!names.includes(name)) names.push(name);
      } else {
        unresolved += 1;
      }
    }
  }

  // Conditions exist but no products are set yet — surface the half-built state.
  if (entries === 0) return `${conditions.length} condition${conditions.length === 1 ? '' : 's'}`;
  // Products are set but the catalog hasn't resolved their names — fall back to a count.
  if (names.length === 0) return `Targets ${entries} product${entries === 1 ? '' : 's'}`;

  const shown = names.slice(0, 2);
  const remaining = names.length - shown.length + unresolved;
  return `Targets ${shown.join(', ')}${remaining > 0 ? ` +${remaining}` : ''}`;
};

const exclusionChips = (flow: BuilderOfferFlowContent): string[] => {
  const chips: string[] = [];
  if (flow.data?.excludeSubscribedProducts) chips.push('Excl. subscribed');
  if (flow.data?.excludePreviouslyPurchased) {
    const lookback = flow.data?.previousPurchaseLookback;
    chips.push(
      lookback && lookback !== PreviousPurchaseLookback.Ever
        ? `Excl. purchased in ${lookback}`
        : 'Excl. previously purchased',
    );
  }
  return chips;
};

const configWarnings = (flow: BuilderOfferFlowContent): string[] => {
  const steps: Step[] = flow.data?.steps ?? [];
  const warnings: string[] = [];
  if (steps.length === 0) {
    warnings.push('No steps configured');
    return warnings;
  }
  const noTemplate = steps.filter((s) => !templateRefId(s)).length;
  if (noTemplate) warnings.push(`${noTemplate} step${noTemplate === 1 ? '' : 's'} missing a template`);
  const noOffers = steps.filter((s) => (s.offers?.length ?? 0) === 0).length;
  if (noOffers) warnings.push(`${noOffers} step${noOffers === 1 ? '' : 's'} with no offers`);
  return warnings;
};

const OfferFlowList: React.FC<OfferFlowListProps> = ({
  flows,
  products,
  templates,
  offers,
  onSelect,
  onCreate,
  onDuplicate,
  canWrite,
  busy,
  onDraftSplitTest,
  onEditVariant,
  onSaveWeights,
  onAddVariant,
  onRemoveVariant,
  onSetStatus,
  onEnd,
}) => {
  if (flows.length === 0) {
    return (
      <EmptyState
        message="No offer flows yet. Create one to start building a post-checkout offer sequence."
        action={{ label: '+ New flow', onClick: onCreate }}
      />
    );
  }

  const nameById = new Map<string, string>(products.map((p) => [p.id ?? '', p.name || p.id || 'Untitled product']));

  const offerCountById = new Map<string, number>(
    templates.map((t) => [t.id ?? '', Math.max(1, t.data?.offerCount ?? 1)]),
  );
  const offerById = new Map<string, CommerceOffer>(offers.map((o) => [o.id, o]));
  const sorted = [...flows].sort(byListOrder);

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((flow) => {
        const isActive = flow.data?.active !== false;
        const isDefault = flow.data?.isDefault === true;
        const chips = exclusionChips(flow);
        const warnings = configWarnings(flow);
        const steps: Step[] = flow.data?.steps ?? [];
        if (isSplitTestFlow(flow)) {
          return (
            <SplitTestGroup
              key={flow.id}
              flow={flow}
              offerCountById={offerCountById}
              offerById={offerById}
              targeting={targetingLabel(flow, nameById)}
              chips={chips}
              canWrite={canWrite}
              busy={busy}
              onEditVariant={onEditVariant}
              onSaveWeights={onSaveWeights}
              onAddVariant={onAddVariant}
              onRemoveVariant={onRemoveVariant}
              onSetStatus={onSetStatus}
              onEnd={onEnd}
            />
          );
        }
        return (
          <div
            key={flow.id}
            role="button"
            tabIndex={0}
            onClick={() => flow.id && onSelect(flow.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (flow.id) onSelect(flow.id);
              }
            }}
            className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-glass)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)]/30 hover:bg-[var(--bg-glass-hover)] focus:outline-none focus-visible:border-[var(--accent)]"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="min-w-0 truncate text-sm font-semibold text-[var(--text-primary)]">
                  {flow.data?.name || 'Untitled flow'}
                </span>
                {isDefault && (
                  <span className="rounded border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    Default
                  </span>
                )}
                <StatusBadge status={isActive ? 'active' : 'neutral'} label={isActive ? 'Active' : 'Inactive'} />
                {warnings.length > 0 && (
                  <span
                    aria-label={warnings.join('; ')}
                    title={warnings.join('\n')}
                    className="inline-flex shrink-0 cursor-help items-center gap-1 rounded border border-[var(--warning)]/40 bg-[var(--warning)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--warning)]"
                  >
                    ⚠ {warnings.length} issue{warnings.length === 1 ? '' : 's'}
                  </span>
                )}
                <span className="ml-auto" />
                {canWrite && (
                  <button
                    type="button"
                    title="Draft a split test of this flow against variants — nothing goes live until you start it"
                    disabled={busy}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDraftSplitTest(flow);
                    }}
                    className="shrink-0 cursor-pointer rounded-md border border-[var(--border-glass)] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)] focus-visible:opacity-100 group-hover:opacity-100 disabled:cursor-not-allowed"
                  >
                    Draft split test
                  </button>
                )}
                <button
                  type="button"
                  title="Duplicate this flow"
                  aria-label="Duplicate this flow"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(flow);
                  }}
                  className="shrink-0 cursor-pointer rounded-md p-1.5 text-[var(--text-muted)] opacity-0 transition-opacity hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)] focus-visible:opacity-100 group-hover:opacity-100"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
                <span>{stepLabel(flow)}</span>
                <span>Priority {flow.data?.priority ?? 0}</span>
                <span className="truncate">{targetingLabel(flow, nameById)}</span>
              </div>
              {chips.length > 0 && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded border border-[var(--border-glass)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
              <FlowStepStrip steps={steps} offerCountById={offerCountById} offerById={offerById} />
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-secondary)]"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OfferFlowList;
