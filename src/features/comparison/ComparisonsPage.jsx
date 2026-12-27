import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/index.js';
import { Badge, Button, EmptyState, MethodTag, Skeleton } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { comparisonsService, engineService } from '../../services/index.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import { diffJsonObjects } from '../../utils/jsonDiff.js';
import { ComparisonToolbar } from './ComparisonToolbar.jsx';
import { DiffSummaryStrip } from './DiffSummaryStrip.jsx';
import { PayloadDiffViewer } from './PayloadDiffViewer.jsx';
import { SchemaChangesTable } from './SchemaChangesTable.jsx';
import { UnsupportedArraysPanel } from './UnsupportedArraysPanel.jsx';
import styles from './ComparisonsPage.module.css';

export function ComparisonsPage() {
  const [selectedComparisonId, setSelectedComparisonId] = useState('');
  const [viewMode, setViewMode] = useState('diff');
  const [showUnchanged, setShowUnchanged] = useState(false);

  const comparisons = useAsyncData(
    ({ signal }) => comparisonsService.listComparisons({ signal }),
    [],
  );

  const comparisonList = useMemo(() => comparisons.data ?? [], [comparisons.data]);

  const activeComparison = useMemo(() => {
    if (comparisonList.length === 0) {
      return null;
    }
    return (
      comparisonList.find((item) => item.id === selectedComparisonId) ??
      comparisonList.find((item) => item.id === 'cmp-checkout-nested') ??
      comparisonList[0]
    );
  }, [comparisonList, selectedComparisonId]);

  const analysis = useAsyncData(
    ({ signal }) =>
      activeComparison
        ? engineService.getAnalysisById(activeComparison.analysisId, { signal })
        : Promise.resolve(null),
    [activeComparison?.analysisId],
  );

  const localDiff = useMemo(() => {
    if (!activeComparison) {
      return null;
    }
    return diffJsonObjects(activeComparison.expectedPayload, activeComparison.receivedPayload);
  }, [activeComparison]);

  const changes = analysis.data?.changes ?? [];
  const addedCount = changes.filter((c) => c.type === 'added').length;
  const removedCount = changes.filter((c) => c.type === 'removed').length;
  const typeChangedCount = changes.filter((c) => c.type === 'type_changed').length;

  const unsupportedArrays = useMemo(() => {
    if (!activeComparison) {
      return [];
    }
    const merged = new Map();
    for (const item of activeComparison.unsupportedArrays ?? []) {
      merged.set(item.field, item);
    }
    for (const item of localDiff?.unsupportedArrays ?? []) {
      if (!merged.has(item.field)) {
        merged.set(item.field, { field: item.field, reason: item.reason });
      }
    }
    return Array.from(merged.values());
  }, [activeComparison, localDiff]);

  function handleReload() {
    comparisons.refetch();
    analysis.refetch();
  }

  return (
    <>
      <PageHeader
        title="Comparisons"
        description="Inspect expected vs. received JSON payloads with dot-notation paths, exact contract changes, and separate unsupported-array metadata."
        meta={
          <Badge variant="warning" dot>
            Mock snapshot
          </Badge>
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleReload}
              title="Re-reads local mock comparison snapshots through comparisonsService"
            >
              <RefreshCw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Reload Mock Data</span>
            </Button>
            {activeComparison && (
              <Link to={`/mappings?analysis=${encodeURIComponent(activeComparison.analysisId)}`}>
                <Button variant="primary" size="sm">
                  <span>View Mappings</span>
                  <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </Link>
            )}
          </>
        }
      />

      {comparisons.isLoading ? (
        <Skeleton height={280} radius="md" />
      ) : comparisons.error ? (
        <div className={styles.errorBox} role="alert">
          <strong className="mono">{comparisons.error.code ?? 'ERROR'}</strong>:{' '}
          {comparisons.error.message}
        </div>
      ) : !activeComparison ? (
        <EmptyState
          title="No comparison snapshots available"
          description="Payload comparison snapshots will appear once returned by comparisonsService."
        />
      ) : (
        <>
          <ComparisonToolbar
            comparisons={comparisonList}
            selectedId={activeComparison.id}
            onSelectId={setSelectedComparisonId}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            showUnchanged={showUnchanged}
            onToggleUnchanged={() => setShowUnchanged((value) => !value)}
          />

          <div className={styles.snapshotMeta}>
            <span className={styles.endpointCell}>
              <MethodTag method={activeComparison.method} />
              <span className={styles.monoPrimary}>{activeComparison.endpoint}</span>
            </span>
            <span className={styles.monoSecondary}>
              analysis: {activeComparison.analysisId} · captured{' '}
              {formatRelativeTime(activeComparison.capturedAt)}
            </span>
          </div>

          <DiffSummaryStrip
            addedCount={addedCount}
            removedCount={removedCount}
            typeChangedCount={typeChangedCount}
            unsupportedArrayCount={unsupportedArrays.length}
            isLoading={analysis.isLoading}
          />

          <PayloadDiffViewer
            expectedPayload={activeComparison.expectedPayload}
            receivedPayload={activeComparison.receivedPayload}
            viewMode={viewMode}
            showUnchanged={showUnchanged}
          />

          <UnsupportedArraysPanel arrays={unsupportedArrays} />

          <SchemaChangesTable
            changes={changes}
            inspectionDetails={localDiff?.inspectionMeta?.details ?? []}
            isLoading={analysis.isLoading}
            error={analysis.error}
          />
        </>
      )}
    </>
  );
}
