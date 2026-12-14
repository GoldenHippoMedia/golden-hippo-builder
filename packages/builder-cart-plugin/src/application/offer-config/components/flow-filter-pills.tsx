import React from 'react';
import { type OfferFlowSplitTestStatus } from '@goldenhippo/builder-cart-schemas';
import { SPLIT_STATUSES, type FlowTypeFilter, type SplitStatusFilter, type SplitTestCounts } from '../flow-filters';

interface FlowFilterPillsProps {
  totalFlows: number;
  counts: SplitTestCounts;
  type: FlowTypeFilter;
  status: SplitStatusFilter;
  onType: (type: FlowTypeFilter) => void;
  onStatus: (status: SplitStatusFilter) => void;
}

const STATUS_LABEL: Record<OfferFlowSplitTestStatus, string> = {
  running: 'Running',
  paused: 'Paused',
  draft: 'Draft',
  ended: 'Ended',
};

const Pill: React.FC<{ active: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }> = ({
  active,
  disabled,
  onClick,
  children,
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-pressed={active}
    onClick={onClick}
    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
      active
        ? 'border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent)]'
        : 'border-[var(--border-glass)] bg-[var(--bg-glass)] text-[var(--text-secondary)] hover:bg-[var(--bg-glass-hover)]'
    }`}
  >
    {children}
  </button>
);

/** Type filter (all flows / split tests) plus, when viewing split tests, a status filter with counts. */
const FlowFilterPills: React.FC<FlowFilterPillsProps> = ({ totalFlows, counts, type, status, onType, onStatus }) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
    <div className="flex items-center gap-2">
      <span className="shrink-0 text-xs font-medium text-[var(--text-secondary)]">Show</span>
      <Pill
        active={type === 'all'}
        onClick={() => {
          onType('all');
          onStatus('any');
        }}
      >
        All flows ({totalFlows})
      </Pill>
      <Pill active={type === 'split-tests'} onClick={() => onType('split-tests')}>
        Split tests ({counts.total})
      </Pill>
    </div>
    {type === 'split-tests' && (
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-xs font-medium text-[var(--text-secondary)]">Status</span>
        <Pill active={status === 'any'} onClick={() => onStatus('any')}>
          Any ({counts.total})
        </Pill>
        {SPLIT_STATUSES.map((s) => (
          <Pill key={s} active={status === s} disabled={counts[s] === 0 && status !== s} onClick={() => onStatus(s)}>
            {STATUS_LABEL[s]} ({counts[s]})
          </Pill>
        ))}
      </div>
    )}
  </div>
);

export default FlowFilterPills;
