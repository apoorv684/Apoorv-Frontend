import { useEffect } from 'react';

/**
 * Registers a window keydown handler for a single key (e.g. "Escape").
 * @param {string} key
 * @param {(event: KeyboardEvent) => void} handler
 * @param {boolean} [enabled=true]
 */
export function useKeyboardShortcut(key, handler, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      return undefined;
    }

    const listener = (event) => {
      if (event.key === key) {
        handler(event);
      }
    };

    window.addEventListener('keydown', listener);
    return () => {
      window.removeEventListener('keydown', listener);
    };
  }, [key, handler, enabled]);
}
