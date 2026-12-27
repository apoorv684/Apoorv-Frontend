import { ArrowRight } from 'lucide-react';
import styles from './MappingsPage.module.css';

/**
 * Schematic old -> new dot-notation field path pairing view.
 */
export function MappingConnector({ oldField, newField }) {
  return (
    <div className={styles.connector} aria-label={`Mapping from ${oldField} to ${newField}`}>
      <div className={styles.connectorNode}>
        <span className={styles.connectorTag}>Expected (old)</span>
        <span className={styles.connectorPath}>{oldField}</span>
      </div>

      <span className={styles.connectorBridge} aria-hidden="true">
        <ArrowRight size={14} strokeWidth={1.75} />
      </span>

      <div className={styles.connectorNode}>
        <span className={styles.connectorTag}>Received (new)</span>
        <span className={styles.connectorPath}>{newField}</span>
      </div>
    </div>
  );
}
