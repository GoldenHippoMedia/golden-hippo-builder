import React from 'react';
import { BuilderOfferFlowContent } from '@goldenhippo/builder-cart-schemas';
import { defaultFlowStatus } from '../default-flow';

interface DefaultFlowBannerProps {
  flows: BuilderOfferFlowContent[];
  canWrite: boolean;
  busy: boolean;
  onKeep: (flowId: string) => void;
  onOpen: (flowId: string) => void;
}

const box =
  'mb-4 rounded-lg border border-[var(--warning)]/30 bg-[var(--warning)]/10 px-4 py-3 text-sm text-[var(--warning)]';

/** Warns when the brand doesn't have exactly one active default flow, and offers a one-click fix for duplicates. */
const DefaultFlowBanner: React.FC<DefaultFlowBannerProps> = ({ flows, canWrite, busy, onKeep, onOpen }) => {
  if (flows.length === 0) return null;
  const status = defaultFlowStatus(flows);
  if (status.kind === 'ok') return null;

  if (status.kind === 'none') {
    return (
      <div className={box}>
        <span className="font-semibold">No active default flow.</span> Orders that match no conditional flow will get no
        offers. Open a flow and turn on “Default flow”.
      </div>
    );
  }

  return (
    <div className={box}>
      <div className="font-semibold">{status.flagged.length} flows are marked as the default.</div>
      <div className="mt-0.5 text-[12px] opacity-90">
        Only one should be. Right now the one that wins ties on priority and last edit is served, so saving either flow
        can change which one customers get.
      </div>
      <div className="mt-2 flex flex-col gap-1.5">
        {status.flagged.map((flow) => (
          <div key={flow.id} className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--text-primary)]">
            <button
              type="button"
              onClick={() => flow.id && onOpen(flow.id)}
              className="cursor-pointer font-medium hover:underline"
            >
              {flow.data?.name || 'Untitled flow'}
            </button>
            {flow.id === status.winnerId && (
              <span className="rounded bg-[var(--success)]/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--success)]">
                Currently served
              </span>
            )}
            {flow.data?.active === false && (
              <span className="rounded bg-[var(--bg-glass-hover)] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[var(--text-muted)]">
                Inactive
              </span>
            )}
            {canWrite && (
              <button
                type="button"
                disabled={busy}
                onClick={() => flow.id && onKeep(flow.id)}
                className="ml-auto cursor-pointer rounded-md border border-[var(--border-glass)] bg-[var(--bg-glass)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Keep this as the default
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DefaultFlowBanner;
