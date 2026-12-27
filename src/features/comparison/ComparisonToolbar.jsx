import { Eye, EyeOff } from 'lucide-react';
import { Select, Tabs } from '../../components/ui/index.js';
import { classNames } from '../../utils/classNames.js';
import styles from './ComparisonsPage.module.css';

const VIEW_TABS = [
  { id: 'diff', label: 'Structured Diff' },
  { id: 'raw', label: 'Raw JSON' },
];

/**
 * Snapshot selector, Structured Diff / Raw JSON switcher, and unchanged toggle.
 */
export function ComparisonToolbar({
  comparisons = [],
  selectedId,
  onSelectId,
  viewMode,
  onViewModeChange,
  showUnchanged,
  onToggleUnchanged,
}) {
  const options = comparisons.map((item) => ({
    value: item.id,
    label: `${item.method} ${item.endpoint} (${item.id})`,
  }));

  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarLeft}>
        <Select
          value={selectedId}
          onChange={onSelectId}
          options={options}
          ariaLabel="Select API comparison snapshot"
        />
      </div>

      <div className={styles.toolbarRight}>
        {viewMode === 'diff' && (
          <button
            type="button"
            aria-pressed={showUnchanged}
            onClick={onToggleUnchanged}
            className={classNames(styles.toggleBtn, showUnchanged && styles.toggleBtnActive)}
          >
            {showUnchanged ? (
              <Eye size={13} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <EyeOff size={13} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>{showUnchanged ? 'Showing unchanged' : 'Hide unchanged'}</span>
          </button>
        )}

        <Tabs
          items={VIEW_TABS}
          activeId={viewMode}
          onChange={onViewModeChange}
          ariaLabel="Comparison view mode"
        />
      </div>
    </div>
  );
}
