import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, DataTable, MethodTag } from '../../components/ui/index.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import styles from './OverviewPage.module.css';

function getEventBadgeVariant(event) {
  if (event.kind === 'mutation') {
    return event.status;
  }
  if (event.status === 'review_required') {
    return 'warning';
  }
  if (event.status === 'healed' || event.status === 'passed_after_review') {
    return 'success';
  }
  return 'neutral';
}

/**
 * Chronological feed combining mock transformation history and mock test run
 * events from Phase 2 services.
 */
export function RecentEventsTable({
  transformations = [],
  testRuns = [],
  contracts = [],
  isLoading = false,
  error = null,
}) {
  const navigate = useNavigate();

  const events = useMemo(() => {
    const contractByEndpoint = new Map(contracts.map((c) => [c.endpoint, c]));

    const mutationEvents = transformations.map((item) => ({
      id: `mutation-${item.id}`,
      refId: item.id,
      kind: 'mutation',
      method: item.method,
      endpoint: item.endpoint,
      contractId: item.contractId,
      summary: `${item.old} → ${item.new}`,
      status: item.status,
      timestamp: item.timestamp,
    }));

    const runEvents = testRuns.map((run) => {
      const matched = contractByEndpoint.get(run.endpoint);
      return {
        id: `run-${run.id}`,
        refId: run.id,
        kind: 'test_run',
        method: matched?.method ?? 'GET',
        endpoint: run.endpoint,
        contractId: matched?.id ?? null,
        summary: `${run.suite} (${run.changesDetected} changes)`,
        status: run.result,
        timestamp: run.executedAt,
      };
    });

    return [...mutationEvents, ...runEvents].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
  }, [contracts, testRuns, transformations]);

  const columns = [
    {
      key: 'kind',
      header: 'Event',
      sortable: true,
      render: (row) => (
        <Badge variant={row.kind === 'mutation' ? 'info' : 'neutral'}>
          {row.kind === 'mutation' ? 'mutation' : 'test_run'}
        </Badge>
      ),
    },
    {
      key: 'endpoint',
      header: 'Endpoint',
      sortable: true,
      render: (row) => (
        <span className={styles.endpointCell}>
          <MethodTag method={row.method} />
          <span className={styles.monoPrimary}>{row.endpoint}</span>
        </span>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{row.summary}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <Badge variant={getEventBadgeVariant(row)}>{row.status}</Badge>,
    },
    {
      key: 'timestamp',
      header: 'Time',
      align: 'right',
      sortable: true,
      render: (row) => (
        <span className={styles.monoSecondary}>{formatRelativeTime(row.timestamp)}</span>
      ),
    },
  ];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Recent Events</h2>
        <span className={styles.sectionMeta}>
          mock history + test runs ({events.length})
        </span>
      </div>

      <DataTable
        caption="Recent contract and mutation events"
        columns={columns}
        rows={events}
        isLoading={isLoading}
        error={error}
        defaultSort={{ key: 'timestamp', direction: 'desc' }}
        emptyTitle="No recent events"
        emptyDescription="Mock mutation and test run events will appear here."
        onRowClick={(row) => {
          if (row.contractId) {
            navigate(`/contracts?contract=${encodeURIComponent(row.contractId)}`);
          } else {
            navigate('/contracts');
          }
        }}
      />
    </section>
  );
}
