import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button, ConfidenceBar, DataTable, MethodTag } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { historyService } from '../../services/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { formatLatency, formatRelativeTime } from '../../utils/formatters.js';
import { HistoryFilters } from './HistoryFilters.jsx';
import { HistorySummaryStrip } from './HistorySummaryStrip.jsx';
import { TransformationTraceDrawer } from './TransformationTraceDrawer.jsx';
import styles from './HistoryPage.module.css';

export function HistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [endpointFilter, setEndpointFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const history = useAsyncData(({ signal }) => historyService.listTransformations({ signal }), []);
  const allTraces = useMemo(() => history.data ?? [], [history.data]);

  const selectedTraceId = searchParams.get('trace');
  const selectedTrace = useMemo(
    () => allTraces.find((item) => item.id === selectedTraceId) ?? null,
    [allTraces, selectedTraceId],
  );

  const endpointOptions = useMemo(() => {
    const endpoints = Array.from(new Set(allTraces.map((item) => item.endpoint))).sort();
    return [
      { value: 'all', label: 'All endpoints' },
      ...endpoints.map((endpoint) => ({ value: endpoint, label: endpoint })),
    ];
  }, [allTraces]);

  const filteredTraces = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allTraces.filter((item) => {
      if (endpointFilter !== 'all' && item.endpoint !== endpointFilter) {
        return false;
      }
      if (statusFilter.startsWith('threshold:')) {
        const expected = statusFilter.slice('threshold:'.length);
        if (getConfidenceStatus(item.confidence) !== expected) {
          return false;
        }
      } else if (statusFilter.startsWith('decision:')) {
        const expected = statusFilter.slice('decision:'.length);
        if (!isHumanReviewStatus(item.status) || item.status !== expected) {
          return false;
        }
      }
      if (query) {
        const haystack =
          `${item.id} ${item.endpoint} ${item.contractId} ${item.old} ${item.new}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [allTraces, endpointFilter, search, statusFilter]);

  const hasActiveFilters =
    Boolean(search.trim()) || endpointFilter !== 'all' || statusFilter !== 'all';

  function handleClearFilters() {
    setSearch('');
    setEndpointFilter('all');
    setStatusFilter('all');
  }

  function handleSelectTrace(trace) {
    setSearchParams({ trace: trace.id });
  }

  function handleCloseDrawer() {
    const next = new URLSearchParams(searchParams);
    next.delete('trace');
    setSearchParams(next);
  }

  const columns = [
    {
      key: 'id',
      header: 'Trace ID',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{row.id}</span>,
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
      key: 'mapping',
      header: 'Mutation (old → new)',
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
      key: 'latencyMs',
      header: 'Latency',
      align: 'right',
      sortable: true,
      render: (row) => <span className={styles.monoSecondary}>{formatLatency(row.latencyMs)}</span>,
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
    <>
      <PageHeader
        title="History"
        description="Inspect historical payload mutations, dot-notation field rewrites, and before/after JSON snippets from historyService."
        meta={
          <Badge variant="warning" dot>
            Mock snapshot
          </Badge>
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={history.refetch}
            title="Re-reads local mock transformation traces through historyService"
          >
            <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Reload Mock Data</span>
          </Button>
        }
      />

      <HistorySummaryStrip traces={allTraces} isLoading={history.isLoading} />

      <HistoryFilters
        search={search}
        onSearchChange={setSearch}
        endpointFilter={endpointFilter}
        onEndpointChange={setEndpointFilter}
        endpointOptions={endpointOptions}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        visibleCount={filteredTraces.length}
        totalCount={allTraces.length}
      />

      <DataTable
        caption="Payload transformation history"
        columns={columns}
        rows={filteredTraces}
        isLoading={history.isLoading}
        error={history.error}
        defaultSort={{ key: 'timestamp', direction: 'desc' }}
        selectedRowKey={selectedTrace?.id ?? null}
        onRowClick={handleSelectTrace}
        emptyTitle={hasActiveFilters ? 'No matching traces' : 'No transformation records'}
        emptyDescription={
          hasActiveFilters
            ? 'No mock transformation traces match the current search or filter criteria.'
            : 'Historical payload mutations will appear once returned by historyService.'
        }
        emptyAction={
          hasActiveFilters ? (
            <Button variant="secondary" size="sm" onClick={handleClearFilters}>
              Clear filters
            </Button>
          ) : undefined
        }
      />

      <div className={styles.notice}>
        <Info size={15} className={styles.noticeIcon} aria-hidden="true" />
        <span>
          Transformation traces are loaded from isolated mock records via{' '}
          <code className="mono">historyService</code>. Live request mutation logs require the
          FastAPI backend.
        </span>
      </div>

      <TransformationTraceDrawer trace={selectedTrace} onClose={handleCloseDrawer} />
    </>
  );
}
