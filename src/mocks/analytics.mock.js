/**
 * Frontend preview analytics & contract test run metrics.
 *
 * MOCK DATA ONLY — never import directly inside UI components.
 */

export const MOCK_ANALYTICS_SUMMARY = Object.freeze({
  range: '7d',
  totals: {
    monitoredContracts: 3,
    detectedChanges: 16,
    proposedMappings: 8,
    autoMapped: 4,
    pendingReview: 1,
    suppressed: 1,
    approvedByHuman: 1,
    rejectedByHuman: 1,
    unsupportedArraysFlagged: 1,
    avgOverheadMs: 3.3,
  },
  confidenceBuckets: [
    { range: '0.00–0.49', status: 'suppressed', count: 1 },
    { range: '0.50–0.69', status: 'review', count: 1 },
    { range: '0.70–0.84', status: 'review', count: 2 },
    { range: '0.85–0.92', status: 'auto', count: 2 },
    { range: '0.93–1.00', status: 'auto', count: 2 },
  ],
  driftTrend: [
    { date: 'Dec 21', added: 1, removed: 1, type_changed: 0 },
    { date: 'Dec 22', added: 2, removed: 1, type_changed: 1 },
    { date: 'Dec 23', added: 0, removed: 0, type_changed: 0 },
    { date: 'Dec 24', added: 1, removed: 1, type_changed: 0 },
    { date: 'Dec 25', added: 2, removed: 2, type_changed: 1 },
    { date: 'Dec 26', added: 1, removed: 0, type_changed: 0 },
    { date: 'Dec 27', added: 5, removed: 5, type_changed: 2 },
  ],
  testRuns: [
    {
      id: 'run-408',
      suite: 'users-service contract check',
      endpoint: '/v1/users/{id}',
      executedAt: '2026-12-27T08:18:00.000Z',
      durationMs: 42,
      result: 'healed',
      changesDetected: 4,
      unsupportedArrays: 0,
    },
    {
      id: 'run-407',
      suite: 'checkout-service contract check',
      endpoint: '/v1/checkout/session',
      executedAt: '2026-12-27T08:04:00.000Z',
      durationMs: 68,
      result: 'review_required',
      changesDetected: 7,
      unsupportedArrays: 1,
    },
    {
      id: 'run-406',
      suite: 'billing-service contract check',
      endpoint: '/v1/invoices/{invoice_id}',
      executedAt: '2026-12-27T07:42:00.000Z',
      durationMs: 37,
      result: 'passed_after_review',
      changesDetected: 5,
      unsupportedArrays: 0,
    },
  ],
});
