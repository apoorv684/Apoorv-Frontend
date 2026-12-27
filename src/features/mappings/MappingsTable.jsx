import { Badge, Button, ConfidenceBar, DataTable, MethodTag } from '../../components/ui/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import styles from './MappingsPage.module.css';

/**
 * Sortable table of mapping suggestions with strictly separated
 * Threshold Status (computed from confidence score) and Decision (backend review).
 */
export function MappingsTable({
  mappings = [],
  isLoading = false,
  error = null,
  hasActiveFilters = false,
  onClearFilters,
  selectedKey = null,
  onSelectMapping,
}) {
  const columns = [
    {
      key: 'id',
      header: 'ID',
      width: 60,
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>#{row.id}</span>,
    },
    {
      key: 'endpoint',
      header: 'Endpoint',
      sortable: true,
      render: (row) => (
        <span className={styles.endpointCell}>
          <MethodTag method={row.method} />
          <span className={styles.monoSecondary}>{row.endpoint}</span>
        </span>
      ),
    },
    {
      key: 'mapping',
      header: 'Old → New (dot notation)',
      sortable: true,
      sortValue: (row) => `${row.old} -> ${row.new}`,
      render: (row) => (
        <span className={styles.monoPrimary}>
          {row.old}
          <span className={styles.arrow} aria-hidden="true">
            →
          </span>
          {row.new}
        </span>
      ),
    },
    {
      key: 'confidence',
      header: 'Confidence',
      sortable: true,
      render: (row) => <ConfidenceBar score={row.confidence} />,
    },
    {
      key: 'threshold',
      header: 'Threshold',
      sortable: true,
      sortValue: (row) => getConfidenceStatus(row.confidence),
      render: (row) => {
        const threshold = getConfidenceStatus(row.confidence);
        return <Badge variant={threshold}>{threshold}</Badge>;
      },
    },
    {
      key: 'decision',
      header: 'Decision',
      sortable: true,
      sortValue: (row) => (isHumanReviewStatus(row.status) ? row.status : 'zz_none'),
      render: (row) =>
        isHumanReviewStatus(row.status) ? (
          <Badge variant={row.status} title="Backend-assigned human-review decision">
            {row.status}
          </Badge>
        ) : (
          <span className={styles.mutedDash} title="No human-review decision recorded">
            —
          </span>
        ),
    },
    {
      key: 'actions',
      header: 'Review Actions',
      align: 'right',
      render: () => (
        <span
          className={styles.actionGroup}
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            variant="secondary"
            size="sm"
            disabled
            title="Requires FastAPI backend persistence"
          >
            Approve
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled
            title="Requires FastAPI backend persistence"
          >
            Reject
          </Button>
        </span>
      ),
    },
  ];

  return (
    <DataTable
      caption="Field mapping suggestions"
      columns={columns}
      rows={mappings}
      rowKey={(row) => `${row.analysisId}-${row.id}`}
      isLoading={isLoading}
      error={error}
      selectedRowKey={selectedKey}
      onRowClick={onSelectMapping}
      emptyTitle={hasActiveFilters ? 'No matching mappings' : 'No mapping suggestions'}
      emptyDescription={
        hasActiveFilters
          ? 'No mock mapping suggestions match the active filters.'
          : 'Mapping suggestions will appear once returned by mappingsService.'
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
