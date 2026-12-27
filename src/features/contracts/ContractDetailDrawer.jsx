import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { DetailDrawer } from '../../components/layout/index.js';
import {
  Badge,
  Button,
  CodeBlock,
  ConfidenceBar,
  DataTable,
  EmptyState,
  MethodTag,
  Skeleton,
  Tabs,
} from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { comparisonsService, engineService } from '../../services/index.js';
import { getConfidenceStatus, isHumanReviewStatus } from '../../utils/confidence.js';
import { formatRelativeTime } from '../../utils/formatters.js';
import styles from './ContractsPage.module.css';

const CHANGE_COLUMNS = [
  {
    key: 'field',
    header: 'field',
    sortable: true,
    render: (row) => <span className={styles.monoPrimary}>{row.field}</span>,
  },
  {
    key: 'type',
    header: 'type',
    sortable: true,
    align: 'right',
    render: (row) => <Badge variant={row.type}>{row.type}</Badge>,
  },
];

/**
 * Full ContractDetailDrawer inspecting contract metadata, separate threshold vs.
 * human-review counts, separate unsupported-array metadata, and tabbed views
 * for Changes, Mappings, and exact Raw Contract JSON.
 */
export function ContractDetailDrawer({ contract, onClose }) {
  const [activeTab, setActiveTab] = useState('changes');

  const analysis = useAsyncData(
    ({ signal }) =>
      contract ? engineService.getAnalysisById(contract.analysisId, { signal }) : Promise.resolve(null),
    [contract?.analysisId],
  );

  const comparisons = useAsyncData(
    ({ signal }) =>
      contract ? comparisonsService.listComparisons({ signal }) : Promise.resolve([]),
    [contract?.id],
  );

  const matchedComparison = useMemo(() => {
    if (!contract || !comparisons.data) {
      return null;
    }
    return comparisons.data.find((item) => item.contractId === contract.id) ?? null;
  }, [comparisons.data, contract]);

  const statusBreakdown = useMemo(() => {
    const mappings = analysis.data?.mappings ?? [];
    const counts = {
      auto: 0,
      review: 0,
      suppressed: 0,
      approved: 0,
      rejected: 0,
    };

    for (const mapping of mappings) {
      const threshold = getConfidenceStatus(mapping.confidence);
      counts[threshold] += 1;
      if (isHumanReviewStatus(mapping.status)) {
        counts[mapping.status] += 1;
      }
    }

    return counts;
  }, [analysis.data]);

  const changes = analysis.data?.changes ?? [];
  const mappings = analysis.data?.mappings ?? [];
  const unsupportedArrays = matchedComparison?.unsupportedArrays ?? [];

  const tabItems = [
    { id: 'changes', label: 'Changes', count: changes.length },
    { id: 'mappings', label: 'Mappings', count: mappings.length },
    { id: 'raw', label: 'Raw Contract JSON' },
  ];

  return (
    <DetailDrawer
      open={Boolean(contract)}
      onClose={onClose}
      width={540}
      title={contract?.endpoint ?? ''}
      subtitle={contract ? `${contract.service} · analysis: ${contract.analysisId}` : ''}
      badge={contract ? <MethodTag method={contract.method} /> : null}
      footer={
        <div className={styles.footerLinks}>
          <div className={styles.footerNav}>
            <Link to="/comparisons">
              <Button variant="ghost" size="sm">
                Comparisons
              </Button>
            </Link>
            <Link to="/mappings">
              <Button variant="ghost" size="sm">
                Field Mappings
              </Button>
            </Link>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {contract && (
        <>
          <div className={styles.drawerMetaGrid}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Schema Transition</span>
              <span className={styles.metaValue}>
                {contract.previousVersion} → {contract.schemaVersion}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Mock Snapshot Captured</span>
              <span className={styles.metaValue}>{formatRelativeTime(contract.lastCheckedAt)}</span>
            </div>
          </div>

          <div className={styles.statusCountsBox}>
            <div className={styles.statusGroup}>
              <span className={styles.statusGroupLabel}>Threshold statuses (by score)</span>
              <div className={styles.statusBadges}>
                <Badge variant="auto">auto: {statusBreakdown.auto}</Badge>
                <Badge variant="review">review: {statusBreakdown.review}</Badge>
                <Badge variant="suppressed">suppressed: {statusBreakdown.suppressed}</Badge>
              </div>
            </div>
            <div className={styles.statusGroup}>
              <span className={styles.statusGroupLabel}>Human-review decisions (backend)</span>
              <div className={styles.statusBadges}>
                <Badge variant="approved">approved: {statusBreakdown.approved}</Badge>
                <Badge variant="rejected">rejected: {statusBreakdown.rejected}</Badge>
              </div>
            </div>
          </div>

          {unsupportedArrays.length > 0 && (
            <div className={styles.notice}>
              <Info size={14} className={styles.noticeIcon} aria-hidden="true" />
              <span>
                Separate inspection metadata flagged JSON array field(s){' '}
                <code className="mono">{unsupportedArrays.map((a) => a.field).join(', ')}</code> as{' '}
                <code className="mono">unsupported</code>. Never emitted inside{' '}
                <code className="mono">changes[]</code>.
              </span>
            </div>
          )}

          <div className={styles.drawerSection}>
            <Tabs
              items={tabItems}
              activeId={activeTab}
              onChange={setActiveTab}
              ariaLabel="Contract detail views"
            />

            {analysis.isLoading ? (
              <Skeleton height={200} radius="md" />
            ) : analysis.error ? (
              <div className={styles.errorBox} role="alert">
                <strong className="mono">{analysis.error.code ?? 'ERROR'}</strong>:{' '}
                {analysis.error.message}
              </div>
            ) : activeTab === 'changes' ? (
              <DataTable
                caption="Detected schema changes"
                columns={CHANGE_COLUMNS}
                rows={changes}
                rowKey={(row, idx) => `${row.field}-${row.type}-${idx}`}
                emptyTitle="No schema changes"
                emptyDescription="The contract output contains an empty changes array."
              />
            ) : activeTab === 'mappings' ? (
              mappings.length === 0 ? (
                <EmptyState
                  compact
                  title="No mapping suggestions"
                  description="The contract output contains an empty mappings array."
                />
              ) : (
                <div className={styles.mappingList}>
                  {mappings.map((mapping) => (
                    <div className={styles.mappingCard} key={mapping.id}>
                      <div className={styles.mappingHeader}>
                        <span className={styles.mappingId}>mapping #{mapping.id}</span>
                        <Badge variant={getConfidenceStatus(mapping.confidence)}>
                          {getConfidenceStatus(mapping.confidence)}
                        </Badge>
                      </div>
                      <div className={styles.mappingPair}>
                        <span>{mapping.old}</span>
                        <span className={styles.mappingArrow} aria-hidden="true">
                          →
                        </span>
                        <span>{mapping.new}</span>
                      </div>
                      <div className={styles.mappingFooter}>
                        <ConfidenceBar
                          score={mapping.confidence}
                          decisionStatus={
                            isHumanReviewStatus(mapping.status) ? mapping.status : undefined
                          }
                        />
                        <div className={styles.reviewBtns}>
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
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <CodeBlock
                title={`${contract.analysisId}.json`}
                value={analysis.data ?? { changes: [], mappings: [] }}
                maxHeight={360}
              />
            )}
          </div>
        </>
      )}
    </DetailDrawer>
  );
}
