import { ENV } from '../config/env.js';
import { apiAdapter } from './adapters/apiAdapter.js';
import { mockAdapter } from './adapters/mockAdapter.js';

/**
 * Resolves the active data adapter strictly from environment configuration.
 * Never silently falls back from API mode to mock mode.
 *
 * @param {'mock' | 'api'} [modeOverride]
 */
export function getDataAdapter(modeOverride) {
  const mode = modeOverride ?? ENV.dataMode;
  return mode === 'api' ? apiAdapter : mockAdapter;
}

export function getActiveDataMode(modeOverride) {
  const mode = modeOverride ?? ENV.dataMode;
  return mode === 'api' ? 'api' : 'mock';
}
