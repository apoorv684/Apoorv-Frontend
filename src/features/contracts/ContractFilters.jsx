import { RotateCcw } from 'lucide-react';
import { Button, SearchInput, Select } from '../../components/ui/index.js';
import styles from './ContractsPage.module.css';

const FLAG_OPTIONS = [
  { value: 'all', label: 'All contracts' },
  { value: 'has_review', label: 'Has review items' },
  { value: 'has_suppressed', label: 'Has suppressed' },
  { value: 'unsupported_arrays', label: 'Unsupported arrays' },
];

/**
 * Client-side filter bar for the monitored contracts table.
 */
export function ContractFilters({
  search,
  onSearchChange,
  serviceFilter,
  onServiceChange,
  serviceOptions,
  methodFilter,
  onMethodChange,
  methodOptions,
  flagFilter,
  onFlagChange,
  hasActiveFilters,
  onClearFilters,
  visibleCount,
  totalCount,
}) {
  return (
    <div className={styles.filterBar} role="search" aria-label="Filter monitored contracts">
      <div className={styles.filterControls}>
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search endpoint, service, or analysis ID…"
          ariaLabel="Search monitored contracts"
        />
        <Select
          value={serviceFilter}
          onChange={onServiceChange}
          options={serviceOptions}
          ariaLabel="Filter by service"
        />
        <Select
          value={methodFilter}
          onChange={onMethodChange}
          options={methodOptions}
          ariaLabel="Filter by HTTP method"
        />
        <Select
          value={flagFilter}
          onChange={onFlagChange}
          options={FLAG_OPTIONS}
          ariaLabel="Filter by status flag"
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
