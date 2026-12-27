# Backend Integration Handoff Contract (`Apoorv-Frontend`)

This document defines the exact integration boundary between **Apoorv-Frontend** (React + Vite) and the team's upcoming **FastAPI** backend.

- **Core Engine & SQLite:** Lakshya
- **FastAPI Backend, Auth, API Registration, Transformation & Replay:** Hardik
- **React Frontend:** Apoorv (`Apoorv-Frontend`)

> **Important:** All unknown FastAPI endpoint paths, HTTP methods, and unconfirmed request/response schemas are marked **`TBD`**. No backend routes are invented in this document. Actual endpoint binding in `src/services/adapters/apiAdapter.js` will happen **after** Hardik shares his FastAPI OpenAPI specification.

---

## 1. Existing Frontend Architecture & Service Operations

### Environment & Mode Switching (`src/config/env.js`, `src/services/dataMode.js`)
- `VITE_DATA_MODE`: `"mock"` (default) or `"api"`.
- `VITE_API_BASE_URL`: Base URL for the FastAPI server (e.g., `http://127.0.0.1:8000`).
- `getDataAdapter()` switches cleanly between `mockAdapter` (`src/services/adapters/mockAdapter.js`) and `apiAdapter` (`src/services/adapters/apiAdapter.js`) with **no silent fallback** from API mode to mock mode.
- UI components never import from `src/mocks/*`; all data flows through `src/services/*` and `src/hooks/useAsyncData.js`.

### Current Service Operations (`src/services/`)
All 9 operations below are currently implemented in `mockAdapter.js` and stubbed in `apiAdapter.js` (throwing `ApiNotConfiguredError` until bound):

| Service | Operation | Purpose | FastAPI Route / Method |
| --- | --- | --- | --- |
| `engineService` | `getLatestAnalysis()` | Fetch latest `{ changes, mappings }` contract output | `TBD` |
| `engineService` | `getAnalysisById(analysisId)` | Fetch `{ changes, mappings }` for a specific analysis | `TBD` |
| `contractsService` | `listContracts()` | List monitored REST endpoints & summary counts | `TBD` |
| `comparisonsService` | `listComparisons()` | List expected vs. received payload snapshots | `TBD` |
| `comparisonsService` | `getComparisonById(comparisonId)` | Fetch a single comparison snapshot | `TBD` |
| `mappingsService` | `listMappings({ analysisId })` | List mapping suggestions for an analysis | `TBD` |
| `mappingsService` | `submitMappingReview(mappingId, decision)` | Persist human-review decision (`approved` / `rejected`) | `TBD` |
| `historyService` | `listTransformations()` | List historical payload mutation traces | `TBD` |
| `analyticsService` | `getAnalyticsSummary()` | Fetch aggregated drift trends, totals, and test runs | `TBD` |

---

## 2. `analyze()` Request & Response Structure

### Request Structure
- **Confirmed:** Compares two JSON REST API object payloads (expected/old vs. received/new) with nested objects supported via dot notation.
- **Proposed / Pending (`TBD`):** Exact FastAPI HTTP method, endpoint path, and request body wrapper (e.g., whether payloads are submitted inline or referenced by registered API ID) are **`TBD`** pending Hardik's OpenAPI spec.

### Confirmed Core Response Structure (`src/services/contractValidator.js`)
The frontend strictly validates the core engine output contract via `validateContractOutput(payload)`:

```json
{
  "changes": [
    { "type": "added", "field": "full_name" },
    { "type": "added", "field": "id" },
    { "type": "removed", "field": "name" },
    { "type": "removed", "field": "user_id" }
  ],
  "mappings": [
    { "id": 1, "old": "name", "new": "full_name", "confidence": 0.9519, "status": "auto" },
    { "id": 2, "old": "user_id", "new": "id", "confidence": 0.9306, "status": "auto" }
  ]
}
```

#### Strict Rules Enforced by `contractValidator.js`
1. **Top-level keys:** Strictly `changes` (array) and `mappings` (array).
   > **Integration note:** If FastAPI wraps `{ changes, mappings }` with outer metadata (e.g. `analysis_id`, `endpoint`, `timestamp`), either unwrap before calling `assertContractOutput()` in `apiAdapter.js` or align the outer envelope once Hardik shares the OpenAPI schema.
2. **`changes[]` items:** Must contain **only** `{ type, field }`:
   - `type`: strictly `"added"` | `"removed"` | `"type_changed"`.
   - `field`: non-empty string; nested fields use **dot notation** (e.g., `"billing.address.postal_code"`).
3. **`mappings[]` items:** Must contain **only** `{ id, old, new, confidence, status }`:
   - `id`: integer.
   - `old`: non-empty string (dot notation for nested fields).
   - `new`: non-empty string (dot notation for nested fields).
   - `confidence`: number in `[0, 1]`.
   - `status`: `"auto"` | `"review"` | `"suppressed"` | `"approved"` | `"rejected"`.

---

## 3. Confidence Thresholds & Mapping Status Rules

### Confirmed Threshold Rules (`src/utils/confidence.js`)
Frontend threshold classification (`getConfidenceStatus(score)`) is strictly separated from human-review decisions:

| Confidence Score | Threshold Status | Frontend Meaning |
| --- | --- | --- |
| `>= 0.85` | `auto` | Eligible for automatic mapping |
| `>= 0.50` and `< 0.85` | `review` | Held for human review |
| `< 0.50` | `suppressed` / omitted | Below threshold; engine does not suggest `< 0.50` mappings (frontend classifies `< 0.50` as `suppressed` if present) |

### Confirmed Human-Review & Application Rules
- Human-review statuses **`approved`** and **`rejected`** are assigned only during human review and persisted by the backend.
- **Only `auto` and `approved` mappings** are applied during payload transformation.
- Frontend UI keeps `Approve` / `Reject` buttons **disabled** until `apiAdapter.submitMappingReview()` is bound to Hardik's FastAPI backend.

---

## 4. Mapping Review Requirements (`TBD` Endpoint)

- **Confirmed requirement:** Human reviewers must be able to mark `review` mappings as `approved` or `rejected`, persisted in SQLite via FastAPI.
- **Pending (`TBD`):**
  - Endpoint path & HTTP method: `TBD`
  - Request body schema (e.g., `{ decision: "approved" | "rejected" }`): `TBD`
  - Response body schema (e.g., updated mapping item `{ id, old, new, confidence, status }`): `TBD`

---

## 5. Authentication Requirements (`Authorization: Bearer <token>`)

- **Confirmed requirement:** Protected FastAPI endpoints will authenticate requests using the HTTP header:
  ```http
  Authorization: Bearer <token>
  ```
- **Current frontend support (`src/services/httpClient.js`):**
  - `httpRequest(path, { token, ... })` attaches `Authorization: Bearer <token>` when a non-empty `token` is provided and no `Authorization` header is already set.
  - When no token is provided, no `Authorization` header is sent.
- **Pending (`TBD`):**
  - Login / registration / token-refresh endpoint paths and schemas: `TBD`
  - Token format, expiry, and `401 Unauthorized` refresh/logout flow: `TBD`

---

## 6. FastAPI Error Format

- **Confirmed requirement:** FastAPI error responses use:
  ```json
  { "detail": "message" }
  ```
- **Current frontend support (`src/services/httpClient.js`):**
  - `extractHttpErrorMessage(status, parsedBody)` extracts `parsedBody.detail` (when it is a non-empty string) into `HttpError.message`, while preserving `HttpError.status` and `HttpError.body`.
  - Non-FastAPI or plain-text errors fall back to `"Request failed with status <status>"`.

---

## 7. Unsupported Array Behavior

- **Confirmed requirement:** JSON arrays are **out of scope** and unsupported by the current engine.
- **Frontend enforcement (`src/utils/jsonDiff.js`, `src/features/comparison/UnsupportedArraysPanel.jsx`):**
  - Array fields are **never** emitted inside `changes[]` (neither as a core change nor as an extra `"unsupported"` type).
  - Client-side inspection tracks encountered arrays separately under `unsupportedArrays` (`{ field, reason: "arrays_unsupported" }`) and surfaces them in dedicated UI inspection notices.

---

## 8. API Registration, Transformation & Replay Requirements (`TBD`)

- **Confirmed scope (Hardik's backend):** API registration, payload transformation, and replay.
- **Current frontend status:**
  - `ContractsPage` and `ComparisonsPage` currently read monitored contracts and comparison snapshots (`listContracts`, `listComparisons`).
  - `HistoryPage` displays transformation traces (`id`, `contractId`, `endpoint`, `method`, `timestamp`, `mappingId`, `old`, `new`, `confidence`, `status`, `latencyMs`, `beforeSnippet`, `afterSnippet`).
- **Pending (`TBD`):**
  - API registration endpoint, request payload, and response schema: `TBD`
  - Live check / probe trigger endpoint and response schema: `TBD`
  - Payload transformation & replay trigger endpoint, request body, and response schema: `TBD`

---

## 9. History & Analytics Data Requirements (`TBD`)

- **History (`historyService.listTransformations`):**
  - Frontend currently consumes `{ id, contractId, endpoint, method, timestamp, mappingId, old, new, confidence, status, latencyMs, beforeSnippet, afterSnippet }`.
  - Backend route, pagination/filter query params, and exact response schema: `TBD`.
- **Analytics (`analyticsService.getAnalyticsSummary`):**
  - Frontend currently consumes `{ range, totals, confidenceBuckets, driftTrend, testRuns }`.
  - Whether FastAPI provides a pre-aggregated summary endpoint or raw records aggregated client-side in `apiAdapter.js`: `TBD`.

---

## 10. Confirmed Contract Examples

### Example 1 — Flat Field Mapping (Confirmed Team Output Contract)
```json
{
  "changes": [
    { "type": "added", "field": "full_name" },
    { "type": "added", "field": "id" },
    { "type": "removed", "field": "name" },
    { "type": "removed", "field": "user_id" }
  ],
  "mappings": [
    { "id": 1, "old": "name", "new": "full_name", "confidence": 0.9519, "status": "auto" },
    { "id": 2, "old": "user_id", "new": "id", "confidence": 0.9306, "status": "auto" }
  ]
}
```

### Example 2 — Nested Dot-Notation, `type_changed`, and Human-Review Statuses
```json
{
  "changes": [
    { "type": "added", "field": "invoice.total_amount" },
    { "type": "added", "field": "invoice.currency_code" },
    { "type": "removed", "field": "invoice.amount" },
    { "type": "removed", "field": "invoice.curr" },
    { "type": "type_changed", "field": "invoice.paid_at" }
  ],
  "mappings": [
    { "id": 201, "old": "invoice.amount", "new": "invoice.total_amount", "confidence": 0.8815, "status": "auto" },
    { "id": 202, "old": "invoice.curr", "new": "invoice.currency_code", "confidence": 0.7421, "status": "approved" },
    { "id": 203, "old": "invoice.amount", "new": "invoice.currency_code", "confidence": 0.521, "status": "rejected" }
  ]
}
```

### Example 3 — FastAPI Error Response
```json
{
  "detail": "Contract not found"
}
```
