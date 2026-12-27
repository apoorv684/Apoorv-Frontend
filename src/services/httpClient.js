import { ENV } from '../config/env.js';
import { ApiNotConfiguredError, AppServiceError, HttpError } from './errors.js';

const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Extracts a FastAPI error message from `parsedBody.detail` when it is a
 * non-empty string; otherwise falls back to the standard HTTP status message.
 *
 * @param {number} status
 * @param {unknown} parsedBody
 * @returns {string}
 */
function extractHttpErrorMessage(status, parsedBody) {
  if (
    parsedBody !== null &&
    typeof parsedBody === 'object' &&
    !Array.isArray(parsedBody) &&
    typeof parsedBody.detail === 'string' &&
    parsedBody.detail.trim().length > 0
  ) {
    return parsedBody.detail.trim();
  }
  return `Request failed with status ${status}`;
}

function hasAuthorizationHeader(headers) {
  return Object.keys(headers).some((key) => key.toLowerCase() === 'authorization');
}

/**
 * Minimal fetch wrapper for future FastAPI integration.
 * Contains NO hardcoded endpoint paths.
 *
 * @param {string} path
 * @param {{
 *   method?: string,
 *   body?: unknown,
 *   headers?: Record<string, string>,
 *   token?: string | null,
 *   signal?: AbortSignal,
 *   timeoutMs?: number,
 *   operation?: string,
 * }} [options]
 */
export async function httpRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    operation = path || 'httpRequest',
  } = options;

  if (!ENV.apiBaseUrl) {
    throw new ApiNotConfiguredError(
      operation,
      'VITE_API_BASE_URL is not configured. Set it once the FastAPI backend URL is available.',
    );
  }

  if (!path || typeof path !== 'string') {
    throw new ApiNotConfiguredError(operation);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const forwardAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new AppServiceError('Request aborted', { code: 'ABORTED' });
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  const authHeaders =
    typeof token === 'string' && token.trim().length > 0 && !hasAuthorizationHeader(headers)
      ? { Authorization: `Bearer ${token.trim()}` }
      : {};

  try {
    const url = `${ENV.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders,
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') ?? '';
    const isJson = contentType.includes('application/json');
    const parsedBody = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      throw new HttpError(
        extractHttpErrorMessage(response.status, parsedBody),
        response.status,
        parsedBody,
      );
    }

    return parsedBody;
  } catch (error) {
    if (error instanceof AppServiceError) {
      throw error;
    }
    if (error?.name === 'AbortError') {
      throw new AppServiceError('Request timed out or was aborted', {
        code: 'ABORTED',
        cause: error,
      });
    }
    throw new AppServiceError(error?.message ?? 'Network request failed', {
      code: 'NETWORK_ERROR',
      cause: error,
    });
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
}
