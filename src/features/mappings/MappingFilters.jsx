import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '../../components/ui/index.js';
import styles from './MappingsPage.module.css';

const THRESHOLD_OPTIONS = [
  { value: 'all', label: 'Threshold: all' },
  { value: 'auto', label: 'Threshold: auto (>= 0.85)' },
  { value: 'review', label: 'Threshold: review (0.50–0.84)' },
  { value: 'suppressed', label: 'Threshold: suppressed (< 0.50)' },
];

const DECISION_OPTIONS = [
  { value: 'all', label: 'Decision: all' },
  { value: 'none', label: 'Decision: unreviewed' },
  { value: 'approved', label: 'Decision: approved' },
  { value: 'rejected', label: 'Decision: rejected' },
];

/**
 * Client-side filter bar with separate Threshold and Human-Review Decision filters.
 */
export function MappingFilters({
  search,
  onSearchChange,
  analysisFilter,
  onAnalysisChange,
  analysisOptions,
  thresholdFilter,
  onThresholdChange,
  decisionFilter,
  onDecisionChange,
  hasActiveFilters,
  onClearFilters,
  visibleCount,
  totalCount,
}) {
  return (
    <div className={styles.filterBar} role="search" aria-label="Filter field mappings">
      <div className={styles.filterControls}>
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search old/new dot-path or endpoint…"
          ariaLabel="Search field mappings"
        />
        <Select
          value={analysisFilter}
          onChange={onAnalysisChange}
          options={analysisOptions}
          ariaLabel="Filter by endpoint or analysis"
        />
        <Select
          value={thresholdFilter}
          onChange={onThresholdChange}
          options={THRESHOLD_OPTIONS}
          ariaLabel="Filter by confidence threshold status"
        />
        <Select
          value={decisionFilter}
          onChange={onDecisionChange}
          options={DECISION_OPTIONS}
          ariaLabel="Filter by human-review decision"
        />
      </div>

      <div className={styles.filterRight}>
        <span className={styles.resultCount}>
          {visibleCount} of {totalCount}
        </span>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            <RotateCcw size={12} strokeWidth={1.75} aria-hidden="true" />
            <span>Clear</span>
          </Button>
        )}
      </div>
    </div>
  );
}
