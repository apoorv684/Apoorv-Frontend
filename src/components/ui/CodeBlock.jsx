import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import { classNames } from '../../utils/classNames.js';
import { Button } from './Button.jsx';
import styles from './CodeBlock.module.css';

async function copyToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for non-secure local preview contexts
  if (typeof document === 'undefined') {
    throw new Error('Clipboard API unavailable');
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Copy command failed');
  }
}

/**
 * Clean charcoal JSON / code viewer with optional line numbers and real clipboard copy.
 */
export function CodeBlock({
  value,
  title,
  language = 'json',
  showLineNumbers = true,
  maxHeight,
  className,
}) {
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copied' | 'error'
  const timerRef = useRef(null);

  const formatted = useMemo(() => {
    if (typeof value === 'string') {
      return value;
    }
    try {
      return JSON.stringify(value ?? null, null, 2);
    } catch {
      return String(value);
    }
  }, [value]);

  const lines = useMemo(() => formatted.split('\n'), [formatted]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    try {
      await copyToClipboard(formatted);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
    timerRef.current = setTimeout(() => {
      setCopyState('idle');
    }, 1800);
  }

  return (
    <div className={classNames(styles.container, className)}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <span className={styles.title}>{title ?? language.toUpperCase()}</span>
          {title && <span className={styles.lang}>{language}</span>}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          aria-label={copyState === 'copied' ? 'Copied to clipboard' : 'Copy code to clipboard'}
          className={classNames(
            styles.copyBtn,
            copyState === 'copied' && styles.copied,
            copyState === 'error' && styles.copyError,
          )}
        >
          {copyState === 'copied' ? (
            <>
              <Check size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : copyState === 'error' ? (
            <>
              <AlertCircle size={13} strokeWidth={1.75} aria-hidden="true" />
              <span>Copy failed</span>
            </>
          ) : (
            <>
              <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </Button>
      </div>
      <div className={styles.scrollArea} style={maxHeight ? { maxHeight } : undefined}>
        <pre className={styles.pre}>
          <code>
            {lines.map((line, index) => (
              <span className={styles.line} key={`${index}-${line.length}`}>
                {showLineNumbers && (
                  <span className={styles.lineNumber} aria-hidden="true">
                    {index + 1}
                  </span>
                )}
                <span className={styles.lineText}>{line || ' '}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
