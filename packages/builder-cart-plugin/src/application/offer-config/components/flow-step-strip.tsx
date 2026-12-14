import React from 'react';
import { BuilderOfferFlowContent, OfferType } from '@goldenhippo/builder-cart-schemas';
import { type CommerceOffer } from '@services/commerce-api';
import { offerName, offerQuantityLabel } from './offer-summary';
import { templateRefId } from '../refs';

const DISPLAY_MAX_OFFER_NAMES = 3;

export type FlowStep = NonNullable<NonNullable<BuilderOfferFlowContent['data']>['steps']>[number];

//Placeholder for offer templates with {{ count }} offers
const MiniGlyph: React.FC<{ count: number; empty?: boolean }> = ({ count, empty }) => {
  const n = empty ? 1 : Math.max(1, count);
  const cols = n <= 3 ? n : Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  return (
    <span
      className={`grid h-9 w-9 shrink-0 gap-[2px] rounded-md border p-1.5 ${
        empty ? 'border-dashed border-[var(--border-strong)]' : 'border-[var(--border-glass)]'
      }`}
      style={{ gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}
    >
      {Array.from({ length: n }).map((_, k) => (
        <span
          key={k}
          className="rounded-[2px]"
          style={{
            background: empty ? 'var(--border-strong)' : 'color-mix(in srgb, var(--accent) 55%, var(--border-strong))',
          }}
        />
      ))}
    </span>
  );
};

//Format dollars $47.00 -> $47, $47.14 -> $47.15
const money = (n: number | undefined): string => {
  const v = n ?? 0;
  return `$${Number.isInteger(v) ? v : v.toFixed(2)}`;
};

const offerQtyLabel = (offer: CommerceOffer): string => {
  const base = offerQuantityLabel(offer);
  return offer.subscription ? `${base} subscription`.trim() : base;
};

interface FlowStepStripProps {
  steps: FlowStep[];
  offerCountById: Map<string, number>;
  offerById: Map<string, CommerceOffer>;
}

/** The left-to-right strip of step cards used by the flow list and the split test variant rows. */
const FlowStepStrip: React.FC<FlowStepStripProps> = ({ steps, offerCountById, offerById }) => {
  if (steps.length === 0) return null;
  return (
    // Steps run left-to-right; the strip scrolls horizontally when a flow has many.
    <div className="mt-2 flex items-stretch gap-1.5 overflow-x-auto pb-1">
      {steps.map((step, i) => {
        const hasTemplate = Boolean(templateRefId(step));
        const offerCount = offerCountById.get(templateRefId(step)) ?? 1;
        const poolSize = step.offers?.length ?? 0;
        const backups = hasTemplate ? Math.max(0, poolSize - offerCount) : 0;
        const title = hasTemplate
          ? `Step ${i + 1} — presents ${offerCount} offer${offerCount === 1 ? '' : 's'}, ${poolSize} in pool` +
            (backups > 0 ? ` (${backups} backup${backups === 1 ? '' : 's'})` : '')
          : `Step ${i + 1} — no template, ${poolSize} in pool`;
        const entries = (step.offers ?? [])
          .map((e) => e?.offer)
          .filter((id): id is string => Boolean(id))
          .map((id) => ({ id, offer: offerById.get(id) }));
        const shown = entries.slice(0, DISPLAY_MAX_OFFER_NAMES);
        const more = entries.length - shown.length;
        // The first `offerCount` offers are live; the rest are backups.
        const backupBoundary = hasTemplate && entries.length > offerCount ? offerCount : -1;
        const stepLabelClass = 'mb-1 pl-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]';
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              // Matches the step column so the arrow lines up with the card, not the label.
              <div className="flex shrink-0 flex-col" aria-hidden>
                <span className={`${stepLabelClass} opacity-0`}>Step</span>
                <span className="flex flex-1 items-center px-0.5 text-[var(--text-muted)]">→</span>
              </div>
            )}
            <div className="flex shrink-0 flex-col">
              <span className={stepLabelClass}>Step {i + 1}</span>
              <div className="flex w-[200px] flex-1 flex-col rounded-lg border border-[var(--border-glass)] bg-[var(--bg-secondary)] p-2">
                <div className="flex items-center gap-2" title={title}>
                  <MiniGlyph count={offerCount} empty={!hasTemplate} />
                  <span className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                    {hasTemplate ? `${offerCount} offer${offerCount === 1 ? '' : 's'}` : 'No template'}
                    <span className="text-[var(--text-muted)]"> · {poolSize} in pool</span>
                  </span>
                </div>
                <div className="mt-1.5 flex flex-col gap-1">
                  {entries.length === 0 ? (
                    <span className="text-[11px] italic text-[var(--text-muted)]">No offers</span>
                  ) : (
                    <>
                      {shown.map(({ id, offer }, ni) => {
                        const name = offer ? offerName(offer) : id;
                        const isUpsell = offer?.type === OfferType.Upsell;
                        return (
                          <React.Fragment key={ni}>
                            {ni === backupBoundary && (
                              <div className="my-0.5 flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                                <span className="h-px flex-1 bg-[var(--border-glass)]" />
                                Backups
                                <span className="h-px flex-1 bg-[var(--border-glass)]" />
                              </div>
                            )}
                            <div className="flex items-start gap-1.5">
                              <span
                                className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${
                                  offer ? (isUpsell ? 'bg-[var(--success)]' : 'bg-[#60a5fa]') : 'bg-[var(--text-muted)]'
                                }`}
                                title={offer ? offer.type : undefined}
                              />
                              <div className="min-w-0">
                                <div className="truncate text-[11px] text-[var(--text-primary)]" title={name}>
                                  {name}
                                </div>
                                {offer && (
                                  <div className="text-[10px] text-[var(--text-muted)]">
                                    <span className="text-[var(--text-secondary)]">{offerQtyLabel(offer)}</span>
                                    {' · '}
                                    <span className="line-through">{money(offer.retailPrice)}</span>{' '}
                                    <span className="font-semibold text-[var(--text-secondary)]">
                                      {money(offer.salePrice)}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </React.Fragment>
                        );
                      })}
                      {more > 0 && <span className="pl-3 text-[10px] text-[var(--text-muted)]">+{more} more</span>}
                    </>
                  )}
                </div>
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default FlowStepStrip;
