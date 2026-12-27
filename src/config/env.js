/**
 * Runtime environment configuration.
 *
 * No backend endpoint paths are defined here. FastAPI routes will be wired
 * explicitly in src/services/adapters/apiAdapter.js once the team backend exists.
 */

const metaEnv = import.meta.env ?? {};
const rawDataMode = metaEnv.VITE_DATA_MODE?.toLowerCase();

export const ENV = Object.freeze({
  dataMode: rawDataMode === 'api' ? 'api' : 'mock',
  apiBaseUrl: (metaEnv.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, ''),
  isMockMode: rawDataMode !== 'api',
});
