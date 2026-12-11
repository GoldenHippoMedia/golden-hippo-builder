import React from 'react';
import type { Taxonomy } from '../list-items';

export interface TaxonomyOption {
  id: string;
  label: string;
}

// Literal class strings (not built from the taxonomy name) so Tailwind can see
// and generate them. Colors match the product row chips, per theme in builder-ui.
const CHIP_CLASSES: Record<Taxonomy, { selected: string; idle: string }> = {
  tag: {
    selected: 'border-[var(--tag)] bg-[var(--tag)] text-white',
    idle: 'border-[var(--tag)]/30 bg-[var(--tag)]/10 text-[var(--tag)] hover:bg-[var(--tag)]/20',
  },
  category: {
    selected: 'border-[var(--category)] bg-[var(--category)] text-white',
    idle: 'border-[var(--category)]/30 bg-[var(--category)]/10 text-[var(--category)] hover:bg-[var(--category)]/20',
  },
  ingredient: {
    selected: 'border-[var(--ingredient)] bg-[var(--ingredient)] text-white',
    idle: 'border-[var(--ingredient)]/30 bg-[var(--ingredient)]/10 text-[var(--ingredient)] hover:bg-[var(--ingredient)]/20',
  },
  useCase: {
    selected: 'border-[var(--use-case)] bg-[var(--use-case)] text-white',
    idle: 'border-[var(--use-case)]/30 bg-[var(--use-case)]/10 text-[var(--use-case)] hover:bg-[var(--use-case)]/20',
  },
};

interface TaxonomyFilterBarProps {
  taxonomy: Taxonomy;
  /** Singular, lowercase name for the label, e.g. "category". */
  noun: string;
  options: TaxonomyOption[];
  /** Products per option id (Default locale). */
  counts: Map<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}

/** Chip row opened from a header count; picking a chip narrows the list to products that reference it. */
const TaxonomyFilterBar: React.FC<TaxonomyFilterBarProps> = ({
  taxonomy,
  noun,
  options,
  counts,
  selectedId,
  onSelect,
  onClear,
}) => {
  const sorted = [...options].sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));
  const classes = CHIP_CLASSES[taxonomy];

  return (
    <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-glass)] p-3">
      <span className="mr-1 text-[11px] font-medium text-[var(--text-muted)]">Filter by {noun}:</span>
      {sorted.length === 0 && <span className="text-[11px] italic text-[var(--text-muted)]">None configured yet</span>}
      {sorted.map((option) => {
        const selected = option.id === selectedId;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(option.id)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
              selected ? classes.selected : classes.idle
            }`}
          >
            {option.label}
            <span className="tabular-nums opacity-70">{counts.get(option.id) ?? 0}</span>
          </button>
        );
      })}
      <button
        type="button"
        onClick={onClear}
        className="ml-auto cursor-pointer text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent)]"
      >
        Clear
      </button>
    </div>
  );
};

export default TaxonomyFilterBar;
