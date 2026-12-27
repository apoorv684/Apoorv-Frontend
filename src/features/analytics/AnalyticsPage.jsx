import { useMemo, useState } from 'react';
import { Info, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import {
  analyticsService,
  contractsService,
  mappingsService,
} from '../../services/index.js';
import { ConfidenceDistributionChart } from '../confidence/ConfidenceDistributionChart.jsx';
import { AnalyticsSummaryStrip } from './AnalyticsSummaryStrip.jsx';
import { ReviewDistributionChart } from './ReviewDistributionChart.jsx';
import { SchemaChangeBreakdownChart } from './SchemaChangeBreakdownChart.jsx';
import { TestRunDetailDrawer } from './TestRunDetailDrawer.jsx';
import { TestRunsTable } from './TestRunsTable.jsx';
import styles from './AnalyticsPage.module.css';

export function AnalyticsPage() {
  const [selectedRun, setSelectedRun] = useState(null);

  const analytics = useAsyncData(
    ({ signal }) => analyticsService.getAnalyticsSummary({ signal }),
    [],
  );
  const contracts = useAsyncData(({ signal }) => contractsService.listContracts({ signal }), []);

  const contractList = useMemo(() => contracts.data ?? [], [contracts.data]);
  const analysisKey = contractList.map((c) => c.analysisId).join(',');

  const aggregatedMappings = useAsyncData(
    async ({ signal }) => {
      if (contractList.length === 0) {
        return [];
      }
      const rows = await Promise.all(
        contractList.map((contract) =>
          mappingsService.listMappings({ analysisId: contract.analysisId, signal }),
        ),
      );
      return rows.flat();
    },
    [analysisKey],
  );

  const matchedContractId = useMemo(() => {
    if (!selectedRun) {
      return null;
    }
    return contractList.find((c) => c.endpoint === selectedRun.endpoint)?.id ?? null;
  }, [contractList, selectedRun]);

  function handleReload() {
    analytics.refetch();
    contracts.refetch();
    aggregatedMappings.refetch();
  }

  const mappings = aggregatedMappings.data ?? [];
  const mappingsLoading = contracts.isLoading || aggregatedMappings.isLoading;
  const mappingsError = contracts.error || aggregatedMappings.error;

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Schema change breakdown, confidence distribution, threshold vs. human-review counts, and contract test runs."
        meta={
          <Badge variant="warning" dot>
            Mock snapshot
          </Badge>
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={handleReload}
            title="Re-reads local mock analytics and contract mappings via services"
          >
            <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Reload Mock Data</span>
          </Button>
        }
      />

      <AnalyticsSummaryStrip
        totals={analytics.data?.totals}
        contractCount={contracts.data?.length}
        range={analytics.data?.range ?? '7d'}
        isLoading={analytics.isLoading || contracts.isLoading}
      />

      <div className={styles.twoCol}>
        <SchemaChangeBreakdownChart
          data={analytics.data?.driftTrend ?? []}
          range={analytics.data?.range ?? '7d'}
          isLoading={analytics.isLoading}
          error={analytics.error}
        />

        <ConfidenceDistributionChart mappings={mappings} isLoading={mappingsLoading} />
      </div>

      <ReviewDistributionChart
        mappings={mappings}
        isLoading={mappingsLoading}
        error={mappingsError}
      />

      <TestRunsTable
        testRuns={analytics.data?.testRuns ?? []}
        isLoading={analytics.isLoading}
        error={analytics.error}
        selectedRunId={selectedRun?.id ?? null}
        onSelectRun={setSelectedRun}
      />

      <div className={styles.notice}>
        <Info size={15} className={styles.noticeIcon} aria-hidden="true" />
        <span>
          Charts and test-run summaries are computed strictly from{' '}
          <code className="mono">analyticsService</code>,{' '}
          <code className="mono">contractsService</code>, and{' '}
          <code className="mono">mappingsService</code> mock datasets. Unsupported array counts are
          tracked separately from core schema changes.
        </span>
      </div>

      <TestRunDetailDrawer
        run={selectedRun}
        matchedContractId={matchedContractId}
        onClose={() => setSelectedRun(null)}
      />
    </>
  );
}
