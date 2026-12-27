/**
 * Core agreed engine output contract mock payloads.
 *
 * STRICT CONTRACT:
 * {
 *   changes: [{ type: "added" | "removed" | "type_changed", field: string }],
 *   mappings: [{ id: number, old: string, new: string, confidence: number, status: string }]
 * }
 *
 * - No extra keys inside changes[] items.
 * - JSON array unsupported info is NEVER placed in changes[].
 * - Mapping threshold statuses: auto (>= 0.85), review (>= 0.50 and < 0.85), suppressed (< 0.50).
 * - Human-review statuses (approved, rejected) represent backend-assigned decisions.
 *
 * MOCK DATA ONLY — never import directly inside UI components.
 */

export const MOCK_CONTRACT_OUTPUT_PRIMARY = Object.freeze({
  changes: [
    { type: 'added', field: 'full_name' },
    { type: 'added', field: 'id' },
    { type: 'removed', field: 'name' },
    { type: 'removed', field: 'user_id' },
  ],
  mappings: [
    { id: 1, old: 'name', new: 'full_name', confidence: 0.9519, status: 'auto' },
    { id: 2, old: 'user_id', new: 'id', confidence: 0.9306, status: 'auto' },
  ],
});

export const MOCK_CONTRACT_OUTPUTS_BY_ID = Object.freeze({
  'analysis-user-v2': MOCK_CONTRACT_OUTPUT_PRIMARY,

  'analysis-checkout-nested': Object.freeze({
    changes: [
      { type: 'added', field: 'customer.display_name' },
      { type: 'added', field: 'billing.address.zip_code' },
      { type: 'removed', field: 'customer.full_name' },
      { type: 'removed', field: 'billing.address.postal_code' },
      { type: 'type_changed', field: 'account.is_verified' },
      { type: 'added', field: 'metadata.trace_tag' },
      { type: 'removed', field: 'legacy_ref' },
    ],
    mappings: [
      {
        id: 101,
        old: 'billing.address.postal_code',
        new: 'billing.address.zip_code',
        confidence: 0.9142,
        status: 'auto',
      },
      {
        id: 102,
        old: 'customer.full_name',
        new: 'customer.display_name',
        confidence: 0.7834,
        status: 'review',
      },
      {
        id: 103,
        old: 'legacy_ref',
        new: 'metadata.trace_tag',
        confidence: 0.4128,
        status: 'suppressed',
      },
    ],
  }),

  'analysis-invoice-reviewed': Object.freeze({
    changes: [
      { type: 'added', field: 'invoice.total_amount' },
      { type: 'added', field: 'invoice.currency_code' },
      { type: 'removed', field: 'invoice.amount' },
      { type: 'removed', field: 'invoice.curr' },
      { type: 'type_changed', field: 'invoice.paid_at' },
    ],
    mappings: [
      {
        id: 201,
        old: 'invoice.amount',
        new: 'invoice.total_amount',
        confidence: 0.8815,
        status: 'auto',
      },
      {
        id: 202,
        old: 'invoice.curr',
        new: 'invoice.currency_code',
        confidence: 0.7421,
        status: 'approved',
      },
      {
        id: 203,
        old: 'invoice.amount',
        new: 'invoice.currency_code',
        confidence: 0.521,
        status: 'rejected',
      },
    ],
  }),
});
