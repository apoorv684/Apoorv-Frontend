import { Link } from 'react-router-dom';
import { DetailDrawer } from '../../components/layout/index.js';
import { Badge, Button, CodeBlock, ConfidenceBar, MethodTag } from '../../components/ui/index.js';
import {
  CONFIDENCE_STATUS_META,
  REVIEW_DECISION_META,
  getConfidenceStatus,
  isHumanReviewStatus,
} from '../../utils/confidence.js';
import { formatLatency, formatRelativeTime } from '../../utils/formatters.js';
import { MappingConnector } from '../mappings/MappingConnector.jsx';
import styles from './HistoryPage.module.css';

/**
 * Trace detail drawer showing transformation metadata, MappingConnector,
 * ConfidenceBar, separated Threshold vs. Human-Review statuses, and
 * before/after JSON snippets.
 */
export function TransformationTraceDrawer({ trace, onClose }) {
  const thresholdStatus = trace ? getConfidenceStatus(trace.confidence) : null;
  const thresholdMeta = thresholdStatus ? CONFIDENCE_STATUS_META[thresholdStatus] : null;
  const hasDecision = trace ? isHumanReviewStatus(trace.status) : false;
  const decisionMeta = hasDecision ? REVIEW_DECISION_META[trace.status] : null;

  return (
    <DetailDrawer
      open={Boolean(trace)}
      onClose={onClose}
      width={560}
      title={trace ? `Trace ${trace.id}` : ''}
      subtitle={
        trace
          ? `${trace.endpoint} · ${formatRelativeTime(trace.timestamp)} (${trace.timestamp})`
          : ''
      }
      badge={trace ? <MethodTag method={trace.method} /> : null}
      footer={
        <div className={styles.footerLinks}>
          {trace ? (
            <Link to={`/contracts?contract=${encodeURIComponent(trace.contractId)}`}>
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
      {trace && thresholdMeta && (
        <>
          <div className={styles.drawerMetaGrid}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Trace ID</span>
              <span className={styles.metaValue}>{trace.id}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Contract ID</span>
              <span className={styles.metaValue}>{trace.contractId}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Mapping ID</span>
              <span className={styles.metaValue}>#{trace.mappingId}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Mutation Latency</span>
              <span className={styles.metaValue}>{formatLatency(trace.latencyMs)}</span>
            </div>
          </div>

          <MappingConnector oldField={trace.old} newField={trace.new} />

          <section className={styles.drawerSection} aria-label="Threshold classification">
            <div className={styles.drawerSectionHeader}>
              <span className={styles.drawerSectionTitle}>Threshold Classification (Score Rule)</span>
              <Badge variant={thresholdStatus}>{thresholdStatus}</Badge>
            </div>
            <ConfidenceBar score={trace.confidence} />
            <p className={styles.drawerCopy}>
              Rule band <code className="mono">{thresholdMeta.rangeLabel}</code>:{' '}
              {thresholdMeta.description}.
            </p>
          </section>

          <section className={styles.drawerSection} aria-label="Human-review decision">
            <div className={styles.drawerSectionHeader}>
              <span className={styles.drawerSectionTitle}>Human-Review Decision (Backend)</span>
              {hasDecision ? (
                <Badge variant={trace.status}>{trace.status}</Badge>
              ) : (
                <Badge variant="neutral">none</Badge>
              )}
            </div>
            <p className={styles.drawerCopy}>
              {decisionMeta
                ? decisionMeta.description
                : 'No human-review decision recorded; this transformation reflects the score-based threshold status.'}
            </p>
          </section>

          <div className={styles.snippetsGrid}>
            <CodeBlock
              title="beforeSnippet.json"
              value={trace.beforeSnippet ?? {}}
              maxHeight={220}
            />
            <CodeBlock
              title="afterSnippet.json"
              value={trace.afterSnippet ?? {}}
              maxHeight={220}
            />
          </div>
        </>
      )}
    </DetailDrawer>
  );
}
