import { Info, Play, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import {
  analyticsService,
  contractsService,
  engineService,
  historyService,
} from '../../services/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { DriftTrendChart } from './DriftTrendChart.jsx';
import { PendingReviewsCard } from './PendingReviewsCard.jsx';
import { RecentEventsTable } from './RecentEventsTable.jsx';
import { SummaryMetrics } from './SummaryMetrics.jsx';
import styles from './OverviewPage.module.css';

export function OverviewPage() {
  const analytics = useAsyncData(({ signal }) => analyticsService.getAnalyticsSummary({ signal }), []);
  const contracts = useAsyncData(({ signal }) => contractsService.listContracts({ signal }), []);
  const history = useAsyncData(({ signal }) => historyService.listTransformations({ signal }), []);

  const contractList = contracts.data ?? [];
  const analysisKey = contractList.map((c) => c.analysisId).join(',');

  const pendingReviews = useAsyncData(
    async ({ signal }) => {
      if (contractList.length === 0) {
        return [];
      }
      const analyses = await Promise.all(
        contractList.map(async (contract) => {
          const output = await engineService.getAnalysisById(contract.analysisId, { signal });
          return { contract, output };
        }),
      );
      return analyses.flatMap(({ contract, output }) =>
        output.mappings
          .filter(
            (mapping) =>
              getConfidenceStatus(mapping.confidence) === 'review' &&
              !isHumanReviewStatus(mapping.status),
          )
          .map((mapping) => ({
            ...mapping,
            contractId: contract.id,
            analysisId: contract.analysisId,
            endpoint: contract.endpoint,
            method: contract.method,
          })),
      );
    },
    [analysisKey],
  );

  function handleReloadMock() {
    analytics.refetch();
    contracts.refetch();
    history.refetch();
    pendingReviews.refetch();
  }

  return (
    <>
      <PageHeader
        title="Overview"
        description="Schema drift snapshot, pending review mappings, and recent events loaded from isolated mock datasets via the service layer."
        meta={<Badge variant="warning" dot>Mock snapshot · not live</Badge>}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleReloadMock}
              title="Re-reads local mock datasets through the Phase 2 service layer"
            >
              <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Reload Mock Data</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled
              title="Live contract probing requires the FastAPI backend"
            >
              <Play size={12} strokeWidth={1.75} aria-hidden="true" />
              <span>Run Live Check</span>
            </Button>
          </>
        }
      />

      <SummaryMetrics
        totals={analytics.data?.totals}
        contractCount={contracts.data?.length}
        range={analytics.data?.range ?? '7d'}
        isLoading={analytics.isLoading || contracts.isLoading}
      />

      <div className={styles.mainGrid}>
        <DriftTrendChart
          data={analytics.data?.driftTrend ?? []}
          range={analytics.data?.range ?? '7d'}
          isLoading={analytics.isLoading}
          error={analytics.error}
        />

        <PendingReviewsCard
          items={pendingReviews.data ?? []}
          isLoading={contracts.isLoading || pendingReviews.isLoading}
          error={pendingReviews.error}
        />
      </div>

      <RecentEventsTable
        transformations={history.data ?? []}
        testRuns={analytics.data?.testRuns ?? []}
        contracts={contractList}
        isLoading={history.isLoading || analytics.isLoading || contracts.isLoading}
        error={history.error || analytics.error}
      />

      <div className={styles.notice}>
        <Info size={15} className={styles.noticeIcon} aria-hidden="true" />
        <span>
          Metrics reflect static mock datasets served through{' '}
          <code className="mono">src/services/*</code>, not real-time monitoring. Live checks,
          mapping approvals, and persistent history require the team&apos;s FastAPI backend.
        </span>
      </div>
    </>
  );
}
