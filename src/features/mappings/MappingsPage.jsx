import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import {
  comparisonsService,
  contractsService,
  mappingsService,
} from '../../services/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { ConfidenceDistributionChart } from '../confidence/ConfidenceDistributionChart.jsx';
import { ThresholdScaleCard } from '../confidence/ThresholdScaleCard.jsx';
import { MappingFilters } from './MappingFilters.jsx';
import { MappingInspectorDrawer } from './MappingInspectorDrawer.jsx';
import { MappingsTable } from './MappingsTable.jsx';
import styles from './MappingsPage.module.css';

export function MappingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [thresholdFilter, setThresholdFilter] = useState('all');
  const [decisionFilter, setDecisionFilter] = useState('all');
  const [selectedMappingKey, setSelectedMappingKey] = useState(null);

  const analysisParam = searchParams.get('analysis') ?? 'all';

  const contracts = useAsyncData(({ signal }) => contractsService.listContracts({ signal }), []);
  const comparisons = useAsyncData(
    ({ signal }) => comparisonsService.listComparisons({ signal }),
    [],
  );

  const contractList = useMemo(() => contracts.data ?? [], [contracts.data]);
  const analysisKey = contractList.map((c) => c.analysisId).join(',');

  const aggregatedMappings = useAsyncData(
    async ({ signal }) => {
      if (contractList.length === 0) {
        return [];
      }
      const perContract = await Promise.all(
        contractList.map(async (contract) => {
          const rows = await mappingsService.listMappings({
            analysisId: contract.analysisId,
            signal,
          });
          return rows.map((row) => ({
            ...row,
            contractId: contract.id,
            analysisId: contract.analysisId,
            endpoint: contract.endpoint,
            method: contract.method,
            service: contract.service,
          }));
        }),
      );
      return perContract.flat();
    },
    [analysisKey],
  );

  const allMappings = useMemo(() => aggregatedMappings.data ?? [], [aggregatedMappings.data]);

  const analysisOptions = useMemo(() => {
    return [
      { value: 'all', label: 'All endpoints' },
      ...contractList.map((c) => ({
        value: c.analysisId,
        label: `${c.method} ${c.endpoint}`,
      })),
    ];
  }, [contractList]);

  const effectiveAnalysisFilter = useMemo(() => {
    if (analysisParam === 'all') {
      return 'all';
    }
    const exists = contractList.some((c) => c.analysisId === analysisParam);
    return exists || contractList.length === 0 ? analysisParam : 'all';
  }, [analysisParam, contractList]);

  const filteredMappings = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allMappings.filter((item) => {
      if (effectiveAnalysisFilter !== 'all' && item.analysisId !== effectiveAnalysisFilter) {
        return false;
      }
      if (thresholdFilter !== 'all' && getConfidenceStatus(item.confidence) !== thresholdFilter) {
        return false;
      }
      if (decisionFilter === 'none' && isHumanReviewStatus(item.status)) {
        return false;
      }
      if (
        (decisionFilter === 'approved' || decisionFilter === 'rejected') &&
        item.status !== decisionFilter
      ) {
        return false;
      }
      if (query) {
        const haystack = `${item.old} ${item.new} ${item.endpoint} ${item.service}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [allMappings, decisionFilter, effectiveAnalysisFilter, search, thresholdFilter]);

  const selectedMapping = useMemo(() => {
    if (!selectedMappingKey) {
      return null;
    }
    return allMappings.find((m) => `${m.analysisId}-${m.id}` === selectedMappingKey) ?? null;
  }, [allMappings, selectedMappingKey]);

  const matchedComparison = useMemo(() => {
    if (!selectedMapping || !comparisons.data) {
      return null;
    }
    return comparisons.data.find((c) => c.analysisId === selectedMapping.analysisId) ?? null;
  }, [comparisons.data, selectedMapping]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    effectiveAnalysisFilter !== 'all' ||
    thresholdFilter !== 'all' ||
    decisionFilter !== 'all';

  function handleAnalysisChange(nextAnalysis) {
    const next = new URLSearchParams(searchParams);
    if (nextAnalysis === 'all') {
      next.delete('analysis');
    } else {
      next.set('analysis', nextAnalysis);
    }
    setSearchParams(next);
  }

  function handleClearFilters() {
    setSearch('');
    setThresholdFilter('all');
    setDecisionFilter('all');
    const next = new URLSearchParams(searchParams);
    next.delete('analysis');
    setSearchParams(next);
  }

  function handleReload() {
    contracts.refetch();
    aggregatedMappings.refetch();
    comparisons.refetch();
  }

  const isLoading = contracts.isLoading || aggregatedMappings.isLoading;
  const loadError = contracts.error || aggregatedMappings.error;

  return (
    <>
      <PageHeader
        title="Field Mappings"
        description="Inspect old-to-new dot-notation mapping suggestions, exact confidence threshold classifications, and backend-assigned human-review decisions."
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
            title="Re-reads local mock mappings through mappingsService"
          >
            <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Reload Mock Data</span>
          </Button>
        }
      />

      <section className={styles.twoCol} aria-label="Confidence threshold and distribution">
        <ThresholdScaleCard mappings={filteredMappings} isLoading={isLoading} />
        <ConfidenceDistributionChart mappings={filteredMappings} isLoading={isLoading} />
      </section>

      <MappingFilters
        search={search}
        onSearchChange={setSearch}
        analysisFilter={effectiveAnalysisFilter}
        onAnalysisChange={handleAnalysisChange}
        analysisOptions={analysisOptions}
        thresholdFilter={thresholdFilter}
        onThresholdChange={setThresholdFilter}
        decisionFilter={decisionFilter}
        onDecisionChange={setDecisionFilter}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        visibleCount={filteredMappings.length}
        totalCount={allMappings.length}
      />

      <MappingsTable
        mappings={filteredMappings}
        isLoading={isLoading}
        error={loadError}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        selectedKey={selectedMappingKey}
        onSelectMapping={(row) => setSelectedMappingKey(`${row.analysisId}-${row.id}`)}
      />

      <div className={styles.notice}>
        <Info size={15} className={styles.noticeIcon} aria-hidden="true" />
        <span>
          Threshold classification (<code className="mono">auto &gt;= 0.85</code>,{' '}
          <code className="mono">review 0.50–0.8499</code>,{' '}
          <code className="mono">suppressed &lt; 0.50</code>) is computed strictly from confidence
          scores. <code className="mono">Approve</code> and <code className="mono">Reject</code>{' '}
          decisions remain disabled until the FastAPI backend is connected.
        </span>
      </div>

      <MappingInspectorDrawer
        mapping={selectedMapping}
        comparison={matchedComparison}
        onClose={() => setSelectedMappingKey(null)}
      />
    </>
  );
}
