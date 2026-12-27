import { useMemo } from 'react';
import { Badge, CodeBlock, EmptyState } from '../../components/ui/index.js';
import { classNames } from '../../utils/classNames.js';
import { buildSideBySideDiffRows, formatLeafPreview } from './diffViewHelpers.js';
import styles from './ComparisonsPage.module.css';

const ROW_STATUS_CLASS = {
  added: styles.diffRowAdded,
  removed: styles.diffRowRemoved,
  type_changed: styles.diffRowTypeChanged,
  unsupported_array: styles.diffRowUnsupported,
};

/**
 * Side-by-side expected vs. received JSON payload viewer.
 * Supports "diff" (dot-notation structured diff) and "raw" (CodeBlock JSON).
 */
export function PayloadDiffViewer({
  expectedPayload,
  receivedPayload,
  viewMode = 'diff',
  showUnchanged = false,
}) {
  const allRows = useMemo(
    () => buildSideBySideDiffRows(expectedPayload ?? {}, receivedPayload ?? {}),
    [expectedPayload, receivedPayload],
  );

  const visibleRows = useMemo(
    () => (showUnchanged ? allRows : allRows.filter((row) => row.status !== 'unchanged')),
    [allRows, showUnchanged],
  );

  if (viewMode === 'raw') {
    return (
      <div className={styles.rawGrid}>
        <CodeBlock title="expected.json (old)" value={expectedPayload ?? {}} maxHeight={420} />
        <CodeBlock title="received.json (new)" value={receivedPayload ?? {}} maxHeight={420} />
      </div>
    );
  }

  if (visibleRows.length === 0) {
    return (
      <EmptyState
        title="No leaf differences detected"
        description="Toggle Show unchanged to inspect matching dot-notation fields."
      />
    );
  }

  return (
    <div className={styles.diffCard}>
      <div className={styles.diffScroll}>
        <div className={styles.diffGrid} role="table" aria-label="Side-by-side payload diff">
          <div className={styles.diffHeaderRow} role="row">
            <div className={styles.diffHeaderCell} role="columnheader">
              Field Path (dot notation)
            </div>
            <div className={styles.diffHeaderCell} role="columnheader">
              Expected (old)
            </div>
            <div className={styles.diffHeaderCell} role="columnheader">
              Received (new)
            </div>
            <div className={styles.diffHeaderCell} role="columnheader">
              Diff Status
            </div>
          </div>

          {visibleRows.map((row) => (
            <div
              key={row.path}
              role="row"
              className={classNames(styles.diffRow, ROW_STATUS_CLASS[row.status])}
            >
              <div className={styles.diffCell} role="cell">
                <span className={styles.pathText}>{row.path}</span>
              </div>

              <div className={styles.diffCell} role="cell">
                <span
                  className={classNames(
                    styles.valueText,
                    row.expectedValue === undefined && styles.valueMuted,
                  )}
                  title={formatLeafPreview(row.expectedValue)}
                >
                  {formatLeafPreview(row.expectedValue)}
                </span>
                {row.expectedType && <span className={styles.typePill}>{row.expectedType}</span>}
              </div>

              <div className={styles.diffCell} role="cell">
                <span
                  className={classNames(
                    styles.valueText,
                    row.receivedValue === undefined && styles.valueMuted,
                  )}
                  title={formatLeafPreview(row.receivedValue)}
                >
                  {formatLeafPreview(row.receivedValue)}
                </span>
                {row.receivedType && <span className={styles.typePill}>{row.receivedType}</span>}
              </div>

              <div className={styles.diffCell} role="cell">
                {row.status === 'unsupported_array' ? (
                  <Badge
                    variant="unsupported"
                    title="JSON arrays are unsupported by the current engine"
                  >
                    array (unsupported)
                  </Badge>
                ) : (
                  <Badge variant={row.status === 'unchanged' ? 'neutral' : row.status}>
                    {row.status}
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
