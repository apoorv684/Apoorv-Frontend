import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  Badge,
  ConfidenceBar,
  EmptyState,
  MethodTag,
  Skeleton,
} from '../../components/ui/index.js';
import styles from './OverviewPage.module.css';

/**
 * Displays mappings requiring human review (threshold status: "review",
 * 0.50 <= confidence < 0.85) derived from engineService output contracts.
 */
export function PendingReviewsCard({ items = [], isLoading = false, error = null }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeading}>
          <h2 className={styles.cardTitle}>Pending Review Queue</h2>
          <span className={styles.cardSub}>Mappings with 0.50 &lt;= confidence &lt; 0.85</span>
        </div>
        <Badge variant={items.length > 0 ? 'review' : 'neutral'}>{items.length} pending</Badge>
      </div>

      {isLoading ? (
        <div className={styles.reviewList}>
          <Skeleton height={86} radius="md" />
          <Skeleton height={86} radius="md" />
        </div>
      ) : error ? (
        <div className={styles.errorBanner} role="alert">
          <span>
            <strong className="mono">{error.code ?? 'ERROR'}</strong>: {error.message}
          </span>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          compact
          title="No mappings awaiting review"
          description="All current mock mappings are either auto-eligible (>= 0.85), suppressed (< 0.50), or already reviewed."
        />
      ) : (
        <div className={styles.reviewList}>
          {items.map((item) => (
            <div className={styles.reviewItem} key={`${item.analysisId}-${item.id}`}>
              <div className={styles.reviewTop}>
                <span className={styles.reviewEndpoint}>
                  <MethodTag method={item.method} />
                  <span>{item.endpoint}</span>
                </span>
                <Badge variant="review">review</Badge>
              </div>
              <div className={styles.reviewPair}>
                <span>{item.old}</span>
                <span className={styles.reviewArrow} aria-hidden="true">
                  →
                </span>
                <span>{item.new}</span>
              </div>
              <div className={styles.reviewBottom}>
                <ConfidenceBar score={item.confidence} />
                <span className={styles.reviewNote}>Decision requires FastAPI</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={styles.cardFooter}>
        <span className={styles.reviewNote}>Approve / Reject persistence pending backend</span>
        <Link to="/mappings" className={styles.linkBtn}>
          <span>View mappings</span>
          <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
