# Backend Developer Handoff (`Apoorv-Frontend` → FastAPI)

**Prepared for:** Hardik (FastAPI Backend)  
**Frontend Owner:** Apoorv (`Apoorv-Frontend`)  
**Core Engine & SQLite Owner:** Lakshya  

This handoff document provides everything needed to connect Hardik's upcoming **FastAPI** backend to the completed **Apoorv-Frontend** (Phases 1–6) with minimal rework.

> **Strict Grounding Rule:** No FastAPI routes, HTTP methods, or unconfirmed request/response schemas are invented here. All unknown endpoints and schemas are marked **`TBD`** and will be bound in `src/services/adapters/apiAdapter.js` only after Hardik provides his FastAPI OpenAPI specification.

---

## 1. Existing Frontend Service Operations (All 9 Operations)

All UI views read exclusively through `src/services/*` (`engineService`, `contractsService`, `comparisonsService`, `mappingsService`, `historyService`, `analyticsService`) and `src/hooks/useAsyncData.js`. Switching `VITE_DATA_MODE=api` and `VITE_API_BASE_URL` routes these 9 operations to `src/services/adapters/apiAdapter.js` with **no silent fallback** to mock data.

### 1.1 `engineService.getLatestAnalysis(options)`
- **Adapter Function:** `apiAdapter.getLatestAnalysis(options)` (`src/services/adapters/apiAdapter.js`)
- **Expected Input:** `options = {}` (supports `{ signal, token, mode }`)
- **Expected Normalized Output:**
  ```json
  {
    "changes": [{ "type": "added" | "removed" | "type_changed", "field": "string" }],
    "mappings": [{ "id": 1, "old": "string", "new": "string", "confidence": 0.9519, "status": "auto" }]
  }
  ```
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD` (`Authorization: Bearer <token>` if protected)
- **Implementation Notes:** Strictly validated via `assertContractOutput()` in `src/services/contractValidator.js`. If FastAPI wraps `{ changes, mappings }` in an outer envelope, `apiAdapter.js` must unwrap it before validation.

### 1.2 `engineService.getAnalysisById(analysisId, options)`
- **Adapter Function:** `apiAdapter.getAnalysisById(analysisId, options)`
- **Expected Input:** `analysisId` (`string`), `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:** Strict `{ changes, mappings }` object (same schema as `getLatestAnalysis`).
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** Used by `OverviewPage` (pending review aggregation), `ContractsPage` (`ContractDetailDrawer`), and `ComparisonsPage`. Must pass `assertContractOutput()`.

### 1.3 `contractsService.listContracts(options)`
- **Adapter Function:** `apiAdapter.listContracts(options)`
- **Expected Input:** `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:**
  `Array<{ id, analysisId, service, method, endpoint, schemaVersion, previousVersion, lastCheckedAt, changeCount, mappingCount, autoCount, reviewCount, suppressedCount, hasUnsupportedArrays }>`
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** Consumed by `OverviewPage`, `ContractsPage`, `MappingsPage`, and `AnalyticsPage`. Any snake_case fields from FastAPI will be normalized to camelCase inside `apiAdapter.js`.

### 1.4 `comparisonsService.listComparisons(options)`
- **Adapter Function:** `apiAdapter.listComparisons(options)`
- **Expected Input:** `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:**
  `Array<{ id, contractId, analysisId, endpoint, method, capturedAt, expectedPayload, receivedPayload, unsupportedArrays }>`
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** `unsupportedArrays` (`[{ field, reason }]`) is kept strictly separate from `changes[]` because JSON arrays are unsupported by the engine.

### 1.5 `comparisonsService.getComparisonById(comparisonId, options)`
- **Adapter Function:** `apiAdapter.getComparisonById(comparisonId, options)`
- **Expected Input:** `comparisonId` (`string`), `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:** Single comparison object (same item shape as `listComparisons`) or `null`.
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** Currently unused by UI (`ComparisonsPage` loads via `listComparisons`), ready for direct lookup if needed.

### 1.6 `mappingsService.listMappings(options)`
- **Adapter Function:** `apiAdapter.listMappings(options)`
- **Expected Input:** `options = {}` (`{ analysisId, signal, token, mode }`)
- **Expected Normalized Output:**
  `Array<{ id, old, new, confidence, status }>`
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** `MappingsPage` and `AnalyticsPage` currently fan out `Promise.all` per contract (`analysisId`). If Hardik provides an optional bulk endpoint returning all mappings across contracts, `apiAdapter.js` can support it without UI changes.

### 1.7 `mappingsService.submitMappingReview(mappingId, decision, options)`
- **Adapter Function:** `apiAdapter.submitMappingReview(mappingId, decision, options)`
- **Expected Input:** `mappingId` (`number | string`), `decision` (`"approved" | "rejected"`), `options = {}`
- **Expected Normalized Output:** `TBD` (e.g., updated mapping item or review confirmation)
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD` (expected protected via `Authorization: Bearer <token>`)
- **Implementation Notes:** `Approve` and `Reject` buttons in `ContractDetailDrawer`, `MappingsTable`, and `MappingInspectorDrawer` remain `disabled` until this operation is bound.

### 1.8 `historyService.listTransformations(options)`
- **Adapter Function:** `apiAdapter.listTransformations(options)`
- **Expected Input:** `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:**
  `Array<{ id, contractId, endpoint, method, timestamp, mappingId, old, new, confidence, status, latencyMs, beforeSnippet, afterSnippet }>`
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** Consumed by `OverviewPage` (`RecentEventsTable`) and `HistoryPage` (`TransformationTraceDrawer`).

### 1.9 `analyticsService.getAnalyticsSummary(options)`
- **Adapter Function:** `apiAdapter.getAnalyticsSummary(options)`
- **Expected Input:** `options = {}` (`{ signal, token, mode }`)
- **Expected Normalized Output:**
  `{ range, totals, confidenceBuckets, driftTrend, testRuns }`
- **Backend Route:** `TBD`
- **HTTP Method:** `TBD`
- **Authentication:** `TBD`
- **Implementation Notes:** Consumed by `OverviewPage` and `AnalyticsPage`. If FastAPI exposes raw run/change records instead of a pre-aggregated summary endpoint, `apiAdapter.js` can compute `totals`, `confidenceBuckets`, and `driftTrend` client-side.

---

## 2. Additional Backend Capabilities (Outside the 9 Existing Service Stubs)

The following capabilities belong to the team's full backend scope and are **not yet wired** as frontend service operations (`TBD` until Hardik's OpenAPI spec is shared):

| Capability | Category | Status in Frontend | Required Backend Info |
| --- | --- | --- | --- |
| **User registration & login** | Auth | Not implemented (`httpClient.js` only supports optional `token` header injection) | Route, method, request/response schemas, token expiry, refresh/logout rules (`TBD`) |
| **API registration** | Endpoint Management | Not implemented (only `listContracts` exists) | Route, method, request body (URL, method, baseline schema), response schema (`TBD`) |
| **Contract analysis (`analyze()`)** | Core Engine | Core output shape confirmed (`{ changes, mappings }`), trigger route unbound | Route, method, request payload schema, outer response envelope if any (`TBD`) |
| **Mapping approval / rejection** | Human Review | Stubbed as `submitMappingReview`; UI buttons disabled | Route, method, request body, response schema (`TBD`) |
| **Payload transformation** | Mutation Engine | Only `auto` and `approved` mappings may be applied | Route, method, request/response schemas (`TBD`) |
| **Payload replay** | Replay | Not implemented | Route, method, request/response schemas (`TBD`) |
| **Transformation history** | Audit / Traces | Read stub `listTransformations` exists | Route, method, pagination/filter query params, trace schema (`TBD`) |
| **Analytics** | Telemetry | Read stub `getAnalyticsSummary` exists | Route, method, `range` filter, summary vs. raw records schema (`TBD`) |

---

## 3. Confirmed Engine & Protocol Rules (Must Not Break)

- **Core `changes[]` types:** Only `"added"`, `"removed"`, `"type_changed"`. Nested fields must use **dot notation** (e.g., `"billing.address.postal_code"`).
- **Arrays out of scope:** JSON arrays are unsupported by the engine and must **never** appear in `changes[]`.
- **Confidence thresholds:**
  - `>= 0.85` → `auto`
  - `>= 0.50` and `< 0.85` → `review`
  - `< 0.50` → not suggested by engine (classified `suppressed` in frontend if encountered)
- **Applied mappings:** Only `auto` and human-reviewed `approved` mappings are applied during transformation.
- **Authentication header:** `Authorization: Bearer <token>`.
- **Error format:** `{"detail": "message"}` (`httpClient.js` extracts string `parsedBody.detail` into `HttpError.message`).

---

## 4. Team Responsibilities

### Apoorv (Frontend — `Apoorv-Frontend`)
- Frontend adapter integration in `src/services/adapters/apiAdapter.js`
- Response normalization (snake_case → camelCase, envelope unwrapping) inside `apiAdapter.js`
- Authentication wiring (`token` injection, login/session flow) after confirmed specification
- Frontend integration testing (`VITE_DATA_MODE=api`)
- Frontend documentation (`docs/*`)

### Hardik (Backend — FastAPI)
- FastAPI routes and OpenAPI specification (`/openapi.json` / Swagger)
- Authentication behavior (`Authorization: Bearer <token>`)
- Request/response schemas and `{"detail": "message"}` error responses
- Engine integration (calling Lakshya's core engine + SQLite)
- Payload transformation and replay endpoints
- Backend testing

### Lakshya (Core Engine & Database)
- Core analysis engine (`analyze()`)
- SQLite database schema and persistence
- Engine output compatibility (`{ changes, mappings }`, dot notation, thresholds, arrays out of scope)

---

## 5. Backend Handoff Checklist (Required From Hardik Before Integration)

Before frontend binding starts, Hardik must provide:

1. **OpenAPI JSON or Swagger URL** (e.g. `/openapi.json` or `/docs`).
2. **Exact endpoint paths and HTTP methods** for auth, API registration, analysis, mapping review, transformation, replay, history, and analytics.
3. **Request and response JSON examples** for each endpoint (including any wrapper metadata around `{ changes, mappings }`).
4. **Authentication method and token expiry** (login/register payload format, token lifetime, refresh behavior, and which routes require `Authorization: Bearer <token>`).
5. **Error response format** confirmation (`{"detail": "message"}` vs. Pydantic `422` validation array format).
6. **Pagination and filtering behavior** (query parameter names and response envelope for lists).
7. **Mapping approval/rejection persistence behavior** (request payload, response payload, and valid status transitions).

---

## 6. Safe Step-by-Step Integration Sequence

1. **Review OpenAPI Spec:** Hardik shares `/openapi.json` and the 7 checklist items above; Apoorv verifies `{ changes, mappings }` alignment against `contractValidator.js`.
2. **Configure Environment:** Set `VITE_DATA_MODE=api` and `VITE_API_BASE_URL` in local `.env` (no changes to `mockAdapter.js`).
3. **Wire Authentication:** Implement `authService` and session/token state from Hardik's confirmed auth spec, passing `token` into `httpRequest()`.
4. **Bind Read Operations:** Implement `listContracts`, `getLatestAnalysis`, `getAnalysisById`, `listComparisons`, `listMappings`, `listTransformations`, and `getAnalyticsSummary` in `apiAdapter.js` with snake_case/envelope normalizers.
5. **Bind Mutation & Review Operations:** Implement `submitMappingReview`, API registration, live check, and replay; enable `Approve`, `Reject`, and `Run Live Check` UI controls.
6. **End-to-End Verification:** Test all 6 routes, `401`/`422` `{"detail": "..."}` error rendering, `auto`/`review`/`approved`/`rejected` flows, and payload transformation/replay against the live FastAPI + SQLite server.
