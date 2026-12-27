import { useMemo, useState } from 'react';
import { Badge, DataTable } from '../../components/ui/index.js';
import { classNames } from '../../utils/classNames.js';
import styles from './ComparisonsPage.module.css';

const CHANGE_FILTERS = [
  { id: 'all', label: 'all' },
  { id: 'added', label: 'added' },
  { id: 'removed', label: 'removed' },
  { id: 'type_changed', label: 'type_changed' },
];

/**
 * Displays the exact agreed engine `changes[]` array ({ type, field })
 * enriched read-only with client-side inspectionMeta types when available.
 */
export function SchemaChangesTable({
  changes = [],
  inspectionDetails = [],
  isLoading = false,
  error = null,
}) {
  const [typeFilter, setTypeFilter] = useState('all');

  const detailMap = useMemo(() => {
    const map = new Map();
    for (const detail of inspectionDetails) {
      map.set(`${detail.type}:${detail.field}`, detail);
    }
    return map;
  }, [inspectionDetails]);

  const filteredChanges = useMemo(() => {
    if (typeFilter === 'all') {
      return changes;
    }
    return changes.filter((item) => item.type === typeFilter);
  }, [changes, typeFilter]);

  const columns = [
    {
      key: 'field',
      header: 'changes[].field',
      sortable: true,
      render: (row) => <span className={styles.monoPrimary}>{row.field}</span>,
    },
    {
      key: 'type',
      header: 'changes[].type',
      sortable: true,
      render: (row) => <Badge variant={row.type}>{row.type}</Badge>,
    },
    {
      key: 'types',
      header: 'Observed Types (local diff)',
      align: 'right',
      render: (row) => {
        const detail = detailMap.get(`${row.type}:${row.field}`);
        if (!detail) {
          return <span className={styles.monoSecondary}>—</span>;
        }
        return (
          <span className={styles.monoSecondary}>
            {detail.expectedType ?? 'missing'} → {detail.receivedType ?? 'missing'}
          </span>
        );
      },
    },
  ];

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleGroup}>
          <h2 className={styles.sectionTitle}>Contract Schema Changes (changes[])</h2>
          <span className={styles.sectionSub}>
            Exact agreed engine output · only added, removed, and type_changed
          </span>
        </div>

        <div className={styles.filterPills} role="group" aria-label="Filter schema changes">
          {CHANGE_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={typeFilter === filter.id}
              onClick={() => setTypeFilter(filter.id)}
              className={classNames(
                styles.pillBtn,
                typeFilter === filter.id && styles.pillBtnActive,
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        caption="Core contract schema changes"
        columns={columns}
        rows={filteredChanges}
        rowKey={(row, idx) => `${row.type}-${row.field}-${idx}`}
        isLoading={isLoading}
        error={error}
        emptyTitle="No schema changes match filter"
        emptyDescription="Try selecting 'all' or inspect another API snapshot."
      />
    </section>
  );
}
