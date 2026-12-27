import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '../../components/ui/index.js';
import styles from './HistoryPage.module.css';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'threshold:auto', label: 'Threshold: auto (>= 0.85)' },
  { value: 'threshold:review', label: 'Threshold: review (0.50–0.84)' },
  { value: 'threshold:suppressed', label: 'Threshold: suppressed (< 0.50)' },
  { value: 'decision:approved', label: 'Decision: approved' },
  { value: 'decision:rejected', label: 'Decision: rejected' },
];

/**
 * Client-side filter bar for payload transformation history.
 */
export function HistoryFilters({
  search,
  onSearchChange,
  endpointFilter,
  onEndpointChange,
  endpointOptions,
  statusFilter,
  onStatusChange,
  hasActiveFilters,
  onClearFilters,
  visibleCount,
  totalCount,
}) {
  return (
    <div className={styles.filterBar} role="search" aria-label="Filter transformation history">
      <div className={styles.filterControls}>
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search trace ID, endpoint, or field path…"
          ariaLabel="Search transformation history"
        />
        <Select
          value={endpointFilter}
          onChange={onEndpointChange}
          options={endpointOptions}
          ariaLabel="Filter by endpoint"
        />
        <Select
          value={statusFilter}
          onChange={onStatusChange}
          options={STATUS_OPTIONS}
          ariaLabel="Filter by threshold or review decision"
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
