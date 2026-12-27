import { MOCK_ANALYTICS_SUMMARY } from '../../mocks/analytics.mock.js';
import { MOCK_COMPARISONS } from '../../mocks/comparisons.mock.js';
import {
  MOCK_CONTRACT_OUTPUTS_BY_ID,
  MOCK_CONTRACT_OUTPUT_PRIMARY,
} from '../../mocks/contractOutput.mock.js';
import { MOCK_CONTRACTS } from '../../mocks/contracts.mock.js';
import { MOCK_TRANSFORMATION_HISTORY } from '../../mocks/history.mock.js';
import { assertContractOutput } from '../contractValidator.js';
import { AppServiceError, BackendRequiredError } from '../errors.js';

const DEFAULT_LATENCY_MS = 180;

/**
 * Runtime scenario controls for testing loading, empty, and error states
 * while running in mock mode.
 */
const mockOptions = {
  latencyMs: DEFAULT_LATENCY_MS,
  scenario: 'normal', // 'normal' | 'empty' | 'error'
};

export function configureMockAdapter(next = {}) {
  if (typeof next.latencyMs === 'number' && next.latencyMs >= 0) {
    mockOptions.latencyMs = next.latencyMs;
  }
  if (next.scenario === 'normal' || next.scenario === 'empty' || next.scenario === 'error') {
    mockOptions.scenario = next.scenario;
  }
}

export function getMockAdapterConfig() {
  return { ...mockOptions };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new AppServiceError('Request aborted', { code: 'ABORTED' }));
      return;
    }

    const timer = setTimeout(() => {
      if (signal) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, ms);

    function onAbort() {
      clearTimeout(timer);
      reject(new AppServiceError('Request aborted', { code: 'ABORTED' }));
    }

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

async function resolveMock(factory, { signal, emptyValue = null, scenarioOverride } = {}) {
  const scenario = scenarioOverride ?? mockOptions.scenario;
  if (mockOptions.latencyMs > 0) {
    await wait(mockOptions.latencyMs, signal);
  }
  if (scenario === 'error') {
    throw new AppServiceError('Simulated mock service error (for error-state verification).', {
      code: 'MOCK_ERROR',
    });
  }
  if (scenario === 'empty') {
    return clone(emptyValue);
  }
  return clone(factory());
}

/**
 * Mock data adapter. Returns payloads matching the exact agreed backend
 * output contract for engine analysis calls.
 */
export const mockAdapter = Object.freeze({
  mode: 'mock',

  async getLatestAnalysis(options = {}) {
    const payload = await resolveMock(() => MOCK_CONTRACT_OUTPUT_PRIMARY, {
      ...options,
      emptyValue: { changes: [], mappings: [] },
    });
    return assertContractOutput(payload);
  },

  async getAnalysisById(analysisId, options = {}) {
    const payload = await resolveMock(
      () => MOCK_CONTRACT_OUTPUTS_BY_ID[analysisId] ?? { changes: [], mappings: [] },
      {
        ...options,
        emptyValue: { changes: [], mappings: [] },
      },
    );
    return assertContractOutput(payload);
  },

  async listContracts(options = {}) {
    return resolveMock(() => MOCK_CONTRACTS, { ...options, emptyValue: [] });
  },

  async listComparisons(options = {}) {
    return resolveMock(() => MOCK_COMPARISONS, { ...options, emptyValue: [] });
  },

  async getComparisonById(comparisonId, options = {}) {
    return resolveMock(
      () => MOCK_COMPARISONS.find((entry) => entry.id === comparisonId) ?? null,
      { ...options, emptyValue: null },
    );
  },

  async listMappings(options = {}) {
    const { analysisId = 'analysis-user-v2' } = options;
    const output = await this.getAnalysisById(analysisId, options);
    return output.mappings;
  },

  async submitMappingReview(_mappingId, decision) {
    // Human-review decisions ("approved" | "rejected") must be persisted by the FastAPI backend.
    throw new BackendRequiredError(`submitMappingReview(${decision})`);
  },

  async listTransformations(options = {}) {
    return resolveMock(() => MOCK_TRANSFORMATION_HISTORY, { ...options, emptyValue: [] });
  },

  async getAnalyticsSummary(options = {}) {
    return resolveMock(() => MOCK_ANALYTICS_SUMMARY, { ...options, emptyValue: null });
  },
});
