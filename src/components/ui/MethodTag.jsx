import { classNames } from '../../utils/classNames.js';
import styles from './MethodTag.module.css';

const METHOD_CLASS = {
  GET: styles.get,
  POST: styles.post,
  PUT: styles.put,
  PATCH: styles.patch,
  DELETE: styles.delete,
};

/**
 * Restrained monospace HTTP method indicator inspired by Postman.
 */
export function MethodTag({ method = 'GET', className }) {
  const normalized = String(method).toUpperCase();
  return (
    <span className={classNames(styles.tag, METHOD_CLASS[normalized] ?? styles.default, className)}>
      {normalized}
    </span>
  );
}
