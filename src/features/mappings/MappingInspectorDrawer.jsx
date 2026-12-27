import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DetailDrawer } from '../../components/layout/index.js';
import { Badge, Button, CodeBlock, ConfidenceBar, MethodTag } from '../../components/ui/index.js';
import {
  CONFIDENCE_STATUS_META,
  REVIEW_DECISION_META,
  getConfidenceStatus,
  isHumanReviewStatus,
} from '../../utils/confidence.js';
import { formatLeafPreview, getValueAtDotPath } from '../comparison/diffViewHelpers.js';
import { MappingConnector } from './MappingConnector.jsx';
import styles from './MappingsPage.module.css';

/**
 * Inspector drawer for a single mapping suggestion.
 * Clearly separates threshold classification from backend human-review decisions
 * and never invents confidence factors or reasoning.
 */
export function MappingInspectorDrawer({ mapping, comparison, onClose }) {
  const thresholdStatus = mapping ? getConfidenceStatus(mapping.confidence) : null;
  const thresholdMeta = thresholdStatus ? CONFIDENCE_STATUS_META[thresholdStatus] : null;
  const hasDecision = mapping ? isHumanReviewStatus(mapping.status) : false;
  const decisionMeta = hasDecision ? REVIEW_DECISION_META[mapping.status] : null;

  const sampleValues = useMemo(() => {
    if (!mapping || !comparison) {
      return null;
    }
    const oldLeaf = getValueAtDotPath(comparison.expectedPayload, mapping.old);
    const newLeaf = getValueAtDotPath(comparison.receivedPayload, mapping.new);
    if (!oldLeaf.found && !newLeaf.found) {
      return null;
    }
    return {
      oldFound: oldLeaf.found,
      oldPreview: oldLeaf.found ? formatLeafPreview(oldLeaf.value) : '—',
      newFound: newLeaf.found,
      newPreview: newLeaf.found ? formatLeafPreview(newLeaf.value) : '—',
    };
  }, [comparison, mapping]);

  const rawContractItem = mapping
    ? {
        id: mapping.id,
        old: mapping.old,
        new: mapping.new,
        confidence: mapping.confidence,
        status: mapping.status,
      }
    : null;

  return (
    <DetailDrawer
      open={Boolean(mapping)}
      onClose={onClose}
      width={500}
      title={mapping ? `Mapping #${mapping.id}` : ''}
      subtitle={mapping ? `${mapping.endpoint} · ${mapping.analysisId}` : ''}
      badge={mapping ? <MethodTag method={mapping.method} /> : null}
      footer={
        <div className={styles.drawerSectionHeader} style={{ width: '100%' }}>
          <Link to="/comparisons">
            <Button variant="ghost" size="sm">
              Open Comparisons
            </Button>
          </Link>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {mapping && thresholdMeta && (
        <>
          <MappingConnector oldField={mapping.old} newField={mapping.new} />

          <section className={styles.drawerSection} aria-label="Threshold classification">
            <div className={styles.drawerSectionHeader}>
              <span className={styles.drawerSectionTitle}>Threshold Classification (Score Rule)</span>
              <Badge variant={thresholdStatus}>{thresholdStatus}</Badge>
            </div>
            <ConfidenceBar score={mapping.confidence} />
            <p className={styles.drawerCopy}>
              Rule band <code className="mono">{thresholdMeta.rangeLabel}</code>:{' '}
              {thresholdMeta.description}.
            </p>
          </section>

          <section className={styles.drawerSection} aria-label="Human-review decision">
            <div className={styles.drawerSectionHeader}>
              <span className={styles.drawerSectionTitle}>Human-Review Decision (Backend)</span>
              {hasDecision ? (
                <Badge variant={mapping.status}>{mapping.status}</Badge>
              ) : (
                <Badge variant="neutral">not reviewed</Badge>
              )}
            </div>
            <p className={styles.drawerCopy}>
              {decisionMeta
                ? decisionMeta.description
                : 'No backend-assigned human-review decision recorded. Persisting approve or reject requires the FastAPI backend.'}
            </p>
            <div className={styles.actionGroup}>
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
          </section>

          <section className={styles.drawerSection} aria-label="Snapshot leaf values">
            <div className={styles.drawerSectionHeader}>
              <span className={styles.drawerSectionTitle}>Snapshot Leaf Sample</span>
              <span className={styles.monoSecondary}>
                {comparison ? comparison.id : 'no snapshot'}
              </span>
            </div>
            {sampleValues ? (
              <div className={styles.sampleGrid}>
                <div className={styles.sampleBox}>
                  <span className={styles.sampleLabel}>{mapping.old}</span>
                  <span className={styles.sampleValue}>{sampleValues.oldPreview}</span>
                </div>
                <div className={styles.sampleBox}>
                  <span className={styles.sampleLabel}>{mapping.new}</span>
                  <span className={styles.sampleValue}>{sampleValues.newPreview}</span>
                </div>
              </div>
            ) : (
              <p className={styles.drawerCopy}>No snapshot sample available for this mapping.</p>
            )}
          </section>

          <CodeBlock title="mapping-contract-item.json" value={rawContractItem} />
        </>
      )}
    </DetailDrawer>
  );
}
