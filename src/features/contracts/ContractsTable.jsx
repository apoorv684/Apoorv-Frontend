import { Badge, Button, DataTable, MethodTag } from '../../components/ui/index.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import styles from './ContractsPage.module.css';

/**
 * Sortable monitored contracts table.
 */
export function ContractsTable({
  contracts = [],
  isLoading = false,
  error = null,
  hasActiveFilters = false,
  onClearFilters,
  selectedContractId = null,
  onSelectContract,
}) {
  const columns = [
    {
      key: 'endpoint',
      header: 'Endpoint',
      sortable: true,
      sortValue: (row) => row.endpoint,
      render: (row) => (
        <span className={styles.endpointCell}>
          <MethodTag method={row.method} />
          <span className={styles.monoPrimary}>{row.endpoint}</span>
        </span>
      ),
    },
    {
      key: 'service',
      header: 'Service',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{row.service}</span>,
    },
    {
      key: 'schemaVersion',
      header: 'Version',
      sortable: true,
      render: (row) => (
        <span className={styles.monoSecondary}>
          {row.previousVersion} → {row.schemaVersion}
        </span>
      ),
    },
    {
      key: 'changeCount',
      header: 'Changes',
      align: 'right',
      sortable: true,
      render: (row) => <span className={styles.monoPrimary}>{row.changeCount}</span>,
    },
    {
      key: 'autoCount',
      header: 'Auto',
      align: 'right',
      sortable: true,
      render: (row) => <Badge variant="auto">{row.autoCount}</Badge>,
    },
    {
      key: 'reviewCount',
      header: 'Review',
      align: 'right',
      sortable: true,
      render: (row) =>
        row.reviewCount > 0 ? (
          <Badge variant="review">{row.reviewCount}</Badge>
        ) : (
          <span className={styles.mutedDash}>0</span>
        ),
    },
    {
      key: 'suppressedCount',
      header: 'Suppressed',
      align: 'right',
      sortable: true,
      render: (row) =>
        row.suppressedCount > 0 ? (
          <Badge variant="suppressed">{row.suppressedCount}</Badge>
        ) : (
          <span className={styles.mutedDash}>0</span>
        ),
    },
    {
      key: 'arrays',
      header: 'Array Check',
      sortable: true,
      sortValue: (row) => (row.hasUnsupportedArrays ? 1 : 0),
      render: (row) =>
        row.hasUnsupportedArrays ? (
          <Badge
            variant="unsupported"
            title="JSON arrays are unsupported by the current engine"
          >
            unsupported
          </Badge>
        ) : (
          <span className={styles.mutedDash}>none</span>
        ),
    },
    {
      key: 'lastCheckedAt',
      header: 'Snapshot',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className={styles.monoSecondary}>{formatRelativeTime(row.lastCheckedAt)}</span>
      ),
    },
  ];

  return (
    <DataTable
      caption="Monitored API contracts"
      columns={columns}
      rows={contracts}
      isLoading={isLoading}
      error={error}
      selectedRowKey={selectedContractId}
      onRowClick={onSelectContract}
      emptyTitle={hasActiveFilters ? 'No matching contracts' : 'No monitored contracts'}
      emptyDescription={
        hasActiveFilters
          ? 'No mock contracts match the current search and filter criteria.'
          : 'Contracts will appear once returned by contractsService.'
      }
      emptyAction={
        hasActiveFilters ? (
          <Button variant="secondary" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        ) : undefined
      }
    />
  );
}
