import { Badge, DataTable } from '../../components/ui/index.js';
import { formatLatency, formatRelativeTime } from '../../utils/formatters.js';
import styles from './AnalyticsPage.module.css';

function getResultBadgeVariant(result) {
  if (result === 'healed' || result === 'passed_after_review') {
    return 'success';
  }
  if (result === 'review_required') {
    return 'warning';
  }
  return 'neutral';
}

/**
 * Sortable table of contract test runs from analyticsService.
 */
export function TestRunsTable({
  testRuns = [],
  isLoading = false,
  error = null,
  selectedRunId = null,
  onSelectRun,
}) {
  const columns = [
    {
      key: 'id',
      header: 'Run ID',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{row.id}</span>,
    },
    {
      key: 'suite',
      header: 'Test Suite',
      sortable: true,
      render: (row) => <span className={styles.monoPrimary}>{row.suite}</span>,
    },
    {
      key: 'endpoint',
      header: 'Endpoint',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{row.endpoint}</span>,
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (row) => <Badge variant={getResultBadgeVariant(row.result)}>{row.result}</Badge>,
    },
    {
      key: 'changesDetected',
      header: 'Changes',
      align: 'right',
      sortable: true,
      render: (row) => <span className={styles.monoPrimary}>{row.changesDetected}</span>,
    },
    {
      key: 'unsupportedArrays',
      header: 'Unsupported Arrays',
      align: 'right',
      sortable: true,
      render: (row) =>
        row.unsupportedArrays > 0 ? (
          <Badge variant="unsupported">{row.unsupportedArrays}</Badge>
        ) : (
          <span className={styles.mutedDash}>0</span>
        ),
    },
    {
      key: 'durationMs',
      header: 'Duration',
      align: 'right',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{formatLatency(row.durationMs)}</span>,
    },
    {
      key: 'executedAt',
      header: 'Executed',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className={styles.monoSecondary}>{formatRelativeTime(row.executedAt)}</span>
      ),
    },
  ];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Contract Test Runs</h2>
        <span className={styles.sectionMeta}>
          analyticsService.getAnalyticsSummary() · {testRuns.length} run(s)
        </span>
      </div>

      <DataTable
        caption="Contract test runs"
        columns={columns}
        rows={testRuns}
        isLoading={isLoading}
        error={error}
        selectedRowKey={selectedRunId}
        onRowClick={onSelectRun}
        emptyTitle="No test runs available"
        emptyDescription="Test runs will appear once returned by analyticsService."
      />
    </section>
  );
}
