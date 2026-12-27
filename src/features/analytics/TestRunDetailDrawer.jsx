import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { DetailDrawer } from '../../components/layout/index.js';
import { Badge, Button, CodeBlock } from '../../components/ui/index.js';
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
 * Detail drawer inspecting a single contract test run record.
 * Surfaces unsupportedArrays separately from core schema changes.
 */
export function TestRunDetailDrawer({ run, matchedContractId, onClose }) {
  return (
    <DetailDrawer
      open={Boolean(run)}
      onClose={onClose}
      width={480}
      title={run ? run.suite : ''}
      subtitle={run ? `${run.id} · ${run.endpoint}` : ''}
      badge={run ? <Badge variant={getResultBadgeVariant(run.result)}>{run.result}</Badge> : null}
      footer={
        <div className={styles.footerLinks}>
          {matchedContractId ? (
            <Link to={`/contracts?contract=${encodeURIComponent(matchedContractId)}`}>
              <Button variant="ghost" size="sm">
                Inspect Contract
              </Button>
            </Link>
          ) : (
            <span />
          )}
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {run && (
        <>
          <div className={styles.drawerMetaGrid}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Run ID</span>
              <span className={styles.metaValue}>{run.id}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Endpoint</span>
              <span className={styles.metaValue}>{run.endpoint}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Changes Detected</span>
              <span className={styles.metaValue}>{run.changesDetected}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Duration</span>
              <span className={styles.metaValue}>{formatLatency(run.durationMs)}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Executed</span>
              <span className={styles.metaValue}>{formatRelativeTime(run.executedAt)}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Unsupported Arrays</span>
              <span className={styles.metaValue}>{run.unsupportedArrays}</span>
            </div>
          </div>

          {run.unsupportedArrays > 0 && (
            <div className={styles.notice}>
              <Info size={15} className={styles.noticeIcon} aria-hidden="true" />
              <span>
                This run flagged <strong className="mono">{run.unsupportedArrays}</strong>{' '}
                unsupported JSON array field(s) in inspection metadata. Arrays are kept separate
                from core <code className="mono">changes[]</code> counts.
              </span>
            </div>
          )}

          <CodeBlock title="test-run-record.json" value={run} maxHeight={260} />
        </>
      )}
    </DetailDrawer>
  );
}
