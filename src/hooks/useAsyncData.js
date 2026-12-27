import { useCallback, useEffect, useState } from 'react';
import { getActiveDataMode } from '../services/dataMode.js';

function defaultIsEmpty(value) {
  if (value === null || value === undefined) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === 0) {
      return true;
    }
    if (keys.length === 2 && Array.isArray(value.changes) && Array.isArray(value.mappings)) {
      return value.changes.length === 0 && value.mappings.length === 0;
    }
  }
  return false;
}

/**
 * Standard async data hook managing loading, empty, error, and refetch states.
 * Cancels stale in-flight requests cleanly via AbortController and derives
 * loading state without synchronous setState inside effects.
 *
 * @template T
 * @param {(options: { signal: AbortSignal }) => Promise<T>} fetcher
 * @param {readonly unknown[]} deps
 * @param {{ isEmpty?: (data: T | null) => boolean, mode?: 'mock' | 'api' }} [options]
 */
export function useAsyncData(fetcher, deps = [], options = {}) {
  const { isEmpty: isEmptyCheck = defaultIsEmpty, mode } = options;
  const [reloadToken, setReloadToken] = useState(0);
  const requestKey = JSON.stringify([...deps, reloadToken]);

  const [result, setResult] = useState({
    key: null,
    data: null,
    error: null,
  });

  const refetch = useCallback(() => {
    setReloadToken((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.resolve()
      .then(() => fetcher({ signal: controller.signal }))
      .then((data) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        setResult({ key: requestKey, data, error: null });
      })
      .catch((error) => {
        if (!active || controller.signal.aborted || error?.code === 'ABORTED') {
          return;
        }
        setResult({ key: requestKey, data: null, error });
      });

    return () => {
      active = false;
      controller.abort();
    };
    // Caller specifies dependencies via deps; requestKey changes whenever deps or reloadToken change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const isLoading = result.key !== requestKey;
  const data = isLoading ? null : result.data;
  const error = isLoading ? null : result.error;
  const isEmpty = !isLoading && !error && isEmptyCheck(data);

  return {
    data,
    isLoading,
    isEmpty,
    error,
    refetch,
    source: getActiveDataMode(mode),
  };
}
