import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { classNames } from '../../utils/classNames.js';
import { EmptyState } from './EmptyState.jsx';
import { Skeleton } from './Skeleton.jsx';
import styles from './DataTable.module.css';

function compareValues(left, right) {
  if (left === right) {
    return 0;
  }
  if (left === null || left === undefined) {
    return 1;
  }
  if (right === null || right === undefined) {
    return -1;
  }
  if (typeof left === 'number' && typeof right === 'number') {
    return left - right;
  }
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Dense, sortable developer data table with sticky header, loading skeletons,
 * empty state, error state, and responsive horizontal scrolling.
 *
 * Column shape:
 * {
 *   key: string,
 *   header: string,
 *   align?: 'left' | 'right' | 'center',
 *   width?: string | number,
 *   sortable?: boolean,
 *   sortValue?: (row) => string | number | null | undefined,
 *   render?: (row) => ReactNode,
 * }
 */
export function DataTable({
  columns,
  rows = [],
  rowKey = 'id',
  isLoading = false,
  skeletonRows = 4,
  error = null,
  emptyTitle = 'No records available',
  emptyDescription = 'There is no data to display for this view.',
  emptyAction,
  defaultSort = null,
  onRowClick,
  selectedRowKey = null,
  className,
  caption,
}) {
  const [sortState, setSortState] = useState(defaultSort);

  function getRowId(row, index) {
    if (typeof rowKey === 'function') {
      return rowKey(row, index);
    }
    return row?.[rowKey] ?? index;
  }

  function handleSort(column) {
    if (!column.sortable) {
      return;
    }
    setSortState((prev) => {
      if (!prev || prev.key !== column.key) {
        return { key: column.key, direction: 'asc' };
      }
      if (prev.direction === 'asc') {
        return { key: column.key, direction: 'desc' };
      }
      return null;
    });
  }

  const sortedRows = useMemo(() => {
    if (!sortState) {
      return rows;
    }
    const column = columns.find((col) => col.key === sortState.key);
    if (!column) {
      return rows;
    }
    const multiplier = sortState.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const left = column.sortValue ? column.sortValue(a) : a?.[column.key];
      const right = column.sortValue ? column.sortValue(b) : b?.[column.key];
      return compareValues(left, right) * multiplier;
    });
  }, [columns, rows, sortState]);

  function getAriaSort(column) {
    if (!column.sortable) {
      return undefined;
    }
    if (!sortState || sortState.key !== column.key) {
      return 'none';
    }
    return sortState.direction === 'asc' ? 'ascending' : 'descending';
  }

  return (
    <div className={classNames(styles.wrapper, className)}>
      <div className={styles.scrollArea}>
        <table className={styles.table}>
          {caption && <caption className="srOnly">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => {
                const isSorted = sortState?.key === column.key;
                const alignClass =
                  column.align === 'right'
                    ? styles.alignRight
                    : column.align === 'center'
                      ? styles.alignCenter
                      : undefined;

                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    aria-sort={getAriaSort(column)}
                    className={classNames(styles.th, alignClass)}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        className={classNames(styles.sortBtn, alignClass, isSorted && styles.sortActive)}
                        onClick={() => handleSort(column)}
                      >
                        <span>{column.header}</span>
                        {!isSorted ? (
                          <ArrowUpDown size={12} strokeWidth={1.5} className={styles.sortIcon} aria-hidden="true" />
                        ) : sortState.direction === 'asc' ? (
                          <ArrowUp size={12} strokeWidth={1.75} className={styles.sortIconActive} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={12} strokeWidth={1.75} className={styles.sortIconActive} aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {isLoading &&
              Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} className={styles.row}>
                  {columns.map((column) => (
                    <td key={column.key} className={styles.td}>
                      <Skeleton width={column.align === 'right' ? '48px' : '72%'} height={13} />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && error && (
              <tr>
                <td colSpan={columns.length} className={styles.stateCell}>
                  <div className={styles.errorBox} role="alert">
                    <strong className="mono">{error.code ?? 'ERROR'}</strong>
                    <span>{error.message ?? 'Failed to load table records.'}</span>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading && !error && sortedRows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className={styles.stateCell}>
                  <EmptyState
                    compact
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                  />
                </td>
              </tr>
            )}

            {!isLoading &&
              !error &&
              sortedRows.map((row, index) => {
                const id = getRowId(row, index);
                const isClickable = typeof onRowClick === 'function';
                const isSelected = selectedRowKey !== null && selectedRowKey === id;

                return (
                  <tr
                    key={id}
                    className={classNames(
                      styles.row,
                      isClickable && styles.clickable,
                      isSelected && styles.selected,
                    )}
                    tabIndex={isClickable ? 0 : undefined}
                    onClick={isClickable ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      isClickable
                        ? (event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={classNames(
                          styles.td,
                          column.align === 'right' && styles.alignRight,
                          column.align === 'center' && styles.alignCenter,
                        )}
                      >
                        {column.render ? column.render(row) : row?.[column.key]}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
