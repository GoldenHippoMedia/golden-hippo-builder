import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StatusBadge } from '@goldenhippo/builder-ui';
import { BuilderOfferFlowContent, type OfferFlowSplitTestStatus } from '@goldenhippo/builder-cart-schemas';
import { type CommerceOffer } from '@services/commerce-api';
import FlowStepStrip, { type FlowStep } from './flow-step-strip';
import { evenPercents, rebalance, variantRows } from '../split-test-writes';

interface SplitTestGroupProps {
  flow: BuilderOfferFlowContent;
  offerCountById: Map<string, number>;
  offerById: Map<string, CommerceOffer>;
  /** Targeting summary and exclusion chips — shared by every variant, so shown once on the group. */
  targeting: string;
  chips: string[];
  canWrite: boolean;
  busy: boolean;
  onEditVariant: (flowId: string, variantId: string | null) => void;
  onSaveWeights: (flow: BuilderOfferFlowContent, percents: Record<string, number>) => void;
  onAddVariant: (flow: BuilderOfferFlowContent) => void;
  onRemoveVariant: (flow: BuilderOfferFlowContent, variantId: string) => void;
  onRenameVariant: (flow: BuilderOfferFlowContent, variantId: string, name: string) => void;
  onSetStatus: (flow: BuilderOfferFlowContent, status: OfferFlowSplitTestStatus) => void;
  onEnd: (flow: BuilderOfferFlowContent, winnerId: string) => void;
}

const SWATCHES = ['#c8a951', '#60a5fa', '#34d399', '#f472b6', '#a78bfa', '#fb923c'];

const ghostButton =
  'inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-glass)] bg-[var(--bg-glass)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40';
const primaryButton =
  'inline-flex cursor-pointer items-center gap-1 rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-[#1a1300] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40';

const statusBadge = (status: OfferFlowSplitTestStatus) => {
  if (status === 'running') return <StatusBadge status="active" label="Running" />;
  if (status === 'paused') return <StatusBadge status="warning" label="Paused" />;
  return <StatusBadge status="neutral" label={status === 'ended' ? 'Ended' : 'Draft'} />;
};

const SplitTestGroup: React.FC<SplitTestGroupProps> = ({
  flow,
  offerCountById,
  offerById,
  targeting,
  chips,
  canWrite,
  busy,
  onEditVariant,
  onSaveWeights,
  onAddVariant,
  onRemoveVariant,
  onRenameVariant,
  onSetStatus,
  onEnd,
}) => {
  // Builder-created tests have variations but no marker yet — treat them as drafts until started here.
  const status: OfferFlowSplitTestStatus = flow.data?.splitTest?.status ?? 'draft';
  const running = status === 'running';
  const locked = running || !canWrite;

  const rows = useMemo(() => variantRows(flow), [flow]);
  const signature = rows.map((r) => `${r.id}:${r.percent}`).join('|');
  const [percents, setPercents] = useState<Record<string, number>>(() =>
    Object.fromEntries(rows.map((r) => [r.id, r.percent])),
  );
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [ending, setEnding] = useState(false);
  // A second step before anything destructive is written: the losing variants are removed for good.
  const [confirming, setConfirming] = useState<'end' | 'discard' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const renameDone = useRef(false);
  const [winner, setWinner] = useState<string>('');

  // Re-sync local weights whenever the saved ratios change (after a save, add/remove, or refresh).
  useEffect(() => {
    setPercents(Object.fromEntries(rows.map((r) => [r.id, r.percent])));
  }, [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = rows.some((r) => percents[r.id] !== r.percent);
  const total = Math.round(Object.values(percents).reduce((sum, v) => sum + v, 0) * 100) / 100;
  const totalOk = Math.abs(total - 100) < 0.005;
  const dataFor = (id: string, isControl: boolean) =>
    isControl ? flow.data : ((flow as any).variations?.[id]?.data as BuilderOfferFlowContent['data'] | undefined);
  const stepsFor = (id: string, isControl: boolean): FlowStep[] => dataFor(id, isControl)?.steps ?? [];
  const metaFor = (id: string, isControl: boolean): string => {
    const d = dataFor(id, isControl);
    const n = d?.steps?.length ?? 0;
    return d?.stepTarget && d.stepTarget < n ? `Shows ${d.stepTarget} of ${n} steps` : `${n} step${n === 1 ? '' : 's'}`;
  };

  const winnerRow = rows.find((r) => r.id === winner);
  const testName = flow.data?.splitTest?.name || flow.data?.name || 'Split test';
  const resultsUrl = flow.id ? `https://builder.io/content/${flow.id}` : undefined;
  // A flow is only ever selected if it's active and either targets products or is the brand default.
  const isActiveFlow = flow.data?.active !== false;
  const hasTargeting = (flow.data?.conditions ?? []).length > 0 || flow.data?.isDefault === true;
  const servable = isActiveFlow && hasTargeting;
  const notServedReason = !isActiveFlow
    ? 'it is inactive'
    : 'it has no targeting conditions and is not the default flow';
  const canStart = servable && rows.length > 1 && !dirty && totalOk;
  const startHint = !servable
    ? `Control cannot be reached (${notServedReason}), so the test would get no traffic`
    : 'Add a variant and save weights that total 100%';

  const startRename = (id: string, current: string) => {
    renameDone.current = false;
    setDraftName(current);
    setEditingId(id);
  };
  const finishRename = (id: string, current: string, save: boolean) => {
    if (renameDone.current) return;
    renameDone.current = true;
    setEditingId(null);
    const next = draftName.trim();
    if (save && next && next !== current) onRenameVariant(flow, id, next);
  };

  return (
    <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--bg-glass)]">
      {/* header */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-glass)] px-4 py-3">
        <span className="rounded border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--accent)]">
          Split test
        </span>
        <span className="min-w-0 truncate text-sm font-semibold text-[var(--text-primary)]">{testName}</span>
        {statusBadge(status)}
        {flow.data?.isDefault === true && (
          <span
            title="Control is the brand's default flow — it's the fallback when no conditional flow matches"
            className="rounded border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[var(--accent)]"
          >
            Default flow
          </span>
        )}
        {flow.data?.active === false && <StatusBadge status="neutral" label="Inactive" />}
        <span className="text-[11px] text-[var(--text-muted)]">
          {rows.length} variant{rows.length === 1 ? '' : 's'}
          {flow.data?.splitTest?.startedAt &&
            ` · started ${new Date(flow.data.splitTest.startedAt).toLocaleDateString()}`}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {resultsUrl && (
            <a
              href={resultsUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-medium text-[var(--accent)] hover:underline"
            >
              Open in Builder ↗
            </a>
          )}
          {canWrite && status === 'draft' && (
            <button
              className={primaryButton}
              disabled={busy || !canStart}
              title={canStart ? 'Start serving the variants' : startHint}
              onClick={() => onSetStatus(flow, 'running')}
            >
              Start test
            </button>
          )}
          {canWrite && status === 'paused' && (
            <button className={primaryButton} disabled={busy || dirty} onClick={() => onSetStatus(flow, 'running')}>
              Resume
            </button>
          )}
          {canWrite && running && (
            <button className={ghostButton} disabled={busy} onClick={() => onSetStatus(flow, 'paused')}>
              Pause
            </button>
          )}
          {canWrite && status !== 'draft' && (
            <button
              className={ghostButton}
              disabled={busy}
              onClick={() => {
                setConfirming(null);
                setEnding((v) => !v);
              }}
            >
              End test…
            </button>
          )}
          {canWrite && status === 'draft' && (
            <button
              className={ghostButton}
              disabled={busy}
              onClick={() => (rows.length > 1 ? setConfirming('discard') : onEnd(flow, flow.id ?? ''))}
            >
              Discard test
            </button>
          )}
        </div>
      </div>

      {/* shared targeting */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[var(--border-glass)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
        <span title="Targeting, priority and audience rules are shared by every variant">🔒 Shared</span>
        <span>{targeting}</span>
        <span>Priority {flow.data?.priority ?? 0}</span>
        {chips.map((chip) => (
          <span
            key={chip}
            className="rounded border border-[var(--border-glass)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
          >
            {chip}
          </span>
        ))}
      </div>

      {!running &&
        (servable ? (
          <div className="flex items-center gap-2 border-b border-[var(--border-glass)] bg-[var(--success)]/10 px-4 py-2 text-[11px] text-[var(--success)]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--success)]" />
            <span>
              <span className="font-semibold">Only Control is live right now</span>, serving 100% of its traffic. The
              other variants get no traffic until the test is {status === 'paused' ? 'resumed' : 'started'}.
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-b border-[var(--border-glass)] bg-[var(--warning)]/10 px-4 py-2 text-[11px] text-[var(--warning)]">
            <span className="shrink-0">⚠</span>
            <span>
              <span className="font-semibold">Control cannot be reached</span> — {notServedReason}, so no orders reach
              this flow. Add targeting conditions or make it the default before starting the test.
            </span>
          </div>
        ))}

      {running && (
        <div className="border-b border-[var(--border-glass)] bg-[var(--warning)]/10 px-4 py-2 text-[11px] text-[var(--warning)]">
          This test is running. Pause it to change weights or edit variants.
        </div>
      )}

      {ending && (
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-glass)] bg-[var(--bg-secondary)] px-4 py-3 text-[12px] text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">Keep which variant?</span>
          {rows.map((r) => (
            <label key={r.id} className="inline-flex cursor-pointer items-center gap-1.5">
              <input
                type="radio"
                name={`winner-${flow.id}`}
                checked={winner === r.id}
                onChange={() => setWinner(r.id)}
              />
              {r.name}
            </label>
          ))}
          <button className={primaryButton} disabled={busy || !winner} onClick={() => setConfirming('end')}>
            Continue
          </button>
          <span className="text-[11px] text-[var(--text-muted)]">
            The kept variant becomes this flow; the others are removed.
          </span>
        </div>
      )}

      {confirming && (
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-glass)] bg-[var(--error)]/10 px-4 py-3 text-[12px] text-[var(--error)]">
          <span className="min-w-0 flex-1">
            {confirming === 'end' ? (
              <>
                <span className="font-semibold">End the test and keep {winnerRow?.name}?</span> {rows.length - 1} other
                variant{rows.length - 1 === 1 ? '' : 's'} (
                {rows
                  .filter((r) => r.id !== winner)
                  .map((r) => r.name)
                  .join(', ')}
                ) and {rows.length - 1 === 1 ? 'its' : 'their'} steps will be permanently removed.{' '}
                {winnerRow?.isControl
                  ? 'The flow keeps its current steps.'
                  : `The flow will take ${winnerRow?.name}'s steps and step target.`}{' '}
                This can't be undone from here.
              </>
            ) : (
              <>
                <span className="font-semibold">Discard this draft test?</span> {rows.length - 1} variant
                {rows.length - 1 === 1 ? '' : 's'} and {rows.length - 1 === 1 ? 'its' : 'their'} steps will be
                permanently removed. Control is unchanged.
              </>
            )}
          </span>
          <button
            className="inline-flex cursor-pointer items-center rounded-md bg-[var(--error)] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={busy || (confirming === 'end' && !winner)}
            onClick={() => {
              const kind = confirming;
              setConfirming(null);
              setEnding(false);
              onEnd(flow, kind === 'end' ? winner : (flow.id ?? ''));
            }}
          >
            {confirming === 'end' ? 'Yes, end test' : 'Yes, discard'}
          </button>
          <button className={ghostButton} onClick={() => setConfirming(null)}>
            {confirming === 'end' ? 'Back' : 'Cancel'}
          </button>
        </div>
      )}

      {/* weight bar */}
      <div className="px-4 pt-3 text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
        {running ? 'Traffic split' : 'Planned traffic split (not live yet)'}
      </div>
      <div className="flex h-2 overflow-hidden px-4 pt-1.5">
        <div className="flex h-2 w-full overflow-hidden rounded-full">
          {rows.map((r, i) => (
            <div key={r.id} style={{ width: `${percents[r.id] ?? 0}%`, background: SWATCHES[i % SWATCHES.length] }} />
          ))}
        </div>
      </div>

      {/* variants */}
      <div className="flex flex-col gap-2 p-4">
        {rows.map((r, i) => {
          const isOpen = !!open[r.id];
          const color = SWATCHES[i % SWATCHES.length];
          return (
            <div key={r.id} className="rounded-lg border border-[var(--border-glass)] bg-[var(--bg-secondary)]">
              <div className="flex flex-wrap items-center gap-3 px-3 py-2">
                <button
                  type="button"
                  aria-label={isOpen ? 'Collapse steps' : 'Expand steps'}
                  onClick={() => setOpen((o) => ({ ...o, [r.id]: !isOpen }))}
                  className="cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className={`transition-transform ${isOpen ? 'rotate-90' : ''}`}
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-[#1a1300]"
                  style={{ background: color }}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold text-[var(--text-primary)]">
                    {editingId === r.id ? (
                      <input
                        autoFocus
                        value={draftName}
                        maxLength={60}
                        aria-label="Variant name"
                        onChange={(e) => setDraftName(e.target.value)}
                        onBlur={() => finishRename(r.id, r.name, true)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') finishRename(r.id, r.name, true);
                          if (e.key === 'Escape') finishRename(r.id, r.name, false);
                        }}
                        className="w-48 rounded-md border border-[var(--accent)] bg-[var(--input-bg)] px-1.5 py-0.5 text-[13px] font-semibold text-[var(--text-primary)] outline-none"
                      />
                    ) : !r.isControl && !locked ? (
                      <button
                        type="button"
                        title="Rename variant"
                        disabled={busy}
                        onClick={() => startRename(r.id, r.name)}
                        className="cursor-text rounded px-0.5 text-left decoration-dotted underline-offset-2 hover:underline"
                      >
                        {r.name}
                      </button>
                    ) : (
                      r.name
                    )}
                    {r.isControl && (
                      <span className="ml-1.5 text-[10px] font-normal text-[var(--text-muted)]">original</span>
                    )}
                    {!running &&
                      (r.isControl && servable ? (
                        <span className="ml-2 rounded-full bg-[var(--success)]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--success)]">
                          Live · 100% of traffic
                        </span>
                      ) : (
                        <span className="ml-2 rounded-full bg-[var(--bg-glass-hover)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                          {r.isControl ? 'Not served' : 'Not live'}
                        </span>
                      ))}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{metaFor(r.id, r.isControl)}</div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={percents[r.id] ?? 0}
                  disabled={locked || rows.length < 2}
                  aria-label={`${r.name} traffic share`}
                  onChange={(e) => setPercents((p) => rebalance(p, r.id, Number(e.target.value)))}
                  className="w-40 accent-[var(--accent)] disabled:opacity-40"
                />
                <span className="flex items-center gap-1">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step="any"
                    value={percents[r.id] ?? 0}
                    disabled={locked || rows.length < 2}
                    aria-label={`${r.name} traffic percent`}
                    onChange={(e) => setPercents((p) => rebalance(p, r.id, Number(e.target.value)))}
                    className="w-[5.5rem] rounded-lg border border-[var(--border-glass)] bg-[var(--input-bg)] px-2 py-1 text-center font-mono text-sm tabular-nums text-[var(--text-primary)] outline-none focus:border-[var(--accent)] disabled:opacity-40"
                  />
                  <span className="text-xs text-[var(--text-muted)]">%</span>
                </span>
                <button
                  className={ghostButton}
                  onClick={() => flow.id && onEditVariant(flow.id, r.isControl ? null : r.id)}
                >
                  {locked ? 'View' : 'Edit'} ›
                </button>
                {/* Same-width slot on every row so the weights line up; Control has nothing to remove. */}
                {!locked &&
                  (r.isControl ? (
                    <span className="w-14 shrink-0" aria-hidden />
                  ) : (
                    <button
                      className="w-14 shrink-0 cursor-pointer text-left text-[11px] text-[var(--text-muted)] hover:text-[var(--error)]"
                      disabled={busy}
                      title="Remove this variant"
                      onClick={() => onRemoveVariant(flow, r.id)}
                    >
                      Remove
                    </button>
                  ))}
              </div>
              {isOpen && (
                <div className="border-t border-[var(--border-glass)] px-3 pb-2">
                  {stepsFor(r.id, r.isControl).length === 0 ? (
                    <div className="py-3 text-[11px] italic text-[var(--text-muted)]">No steps</div>
                  ) : (
                    <FlowStepStrip
                      steps={stepsFor(r.id, r.isControl)}
                      offerCountById={offerCountById}
                      offerById={offerById}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* footer */}
      {!locked && (
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--border-glass)] px-4 py-3">
          <button className={ghostButton} disabled={busy} onClick={() => onAddVariant(flow)}>
            + Add variant
          </button>
          {rows.length > 1 && (
            <button
              className={ghostButton}
              disabled={busy}
              title="Give every variant an equal share of traffic"
              onClick={() => setPercents(evenPercents(rows.map((r) => r.id)))}
            >
              Split evenly
            </button>
          )}
          <span className="text-[11px] text-[var(--text-muted)]">
            Total {total}%{!totalOk && ' — must equal 100'}
          </span>
          <div className="ml-auto flex items-center gap-2">
            {dirty && (
              <button
                className={ghostButton}
                onClick={() => setPercents(Object.fromEntries(rows.map((r) => [r.id, r.percent])))}
              >
                Reset
              </button>
            )}
            <button
              className={primaryButton}
              disabled={busy || !dirty || !totalOk}
              onClick={() => onSaveWeights(flow, percents)}
            >
              Save weights
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SplitTestGroup;
