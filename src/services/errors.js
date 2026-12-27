/**
 * Normalized service-layer error classes.
 */

export class AppServiceError extends Error {
  /**
   * @param {string} message
   * @param {{ code?: string, cause?: unknown, details?: unknown }} [options]
   */
  constructor(message, options = {}) {
    super(message);
    this.name = 'AppServiceError';
    this.code = options.code ?? 'SERVICE_ERROR';
    this.details = options.details ?? null;
    if (options.cause !== undefined) {
      this.cause = options.cause;
    }
  }
}

export class ApiNotConfiguredError extends AppServiceError {
  /**
   * Thrown when API mode is selected for an operation whose FastAPI
   * endpoint has not yet been defined or connected.
   *
   * @param {string} operation
   * @param {string} [reason]
   */
  constructor(operation, reason) {
    super(
      reason ??
        `FastAPI endpoint for "${operation}" is not configured yet. Connect the team backend or switch VITE_DATA_MODE to "mock".`,
      { code: 'API_NOT_CONFIGURED', details: { operation } },
    );
    this.name = 'ApiNotConfiguredError';
    this.operation = operation;
  }
}

export class HttpError extends AppServiceError {
  /**
   * @param {string} message
   * @param {number} status
   * @param {unknown} [body]
   */
  constructor(message, status, body = null) {
    super(message, { code: 'HTTP_ERROR', details: { status, body } });
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

export class ContractValidationError extends AppServiceError {
  /**
   * Thrown when a payload violates the agreed { changes, mappings } contract.
   *
   * @param {string[]} issues
   * @param {unknown} [payload]
   */
  constructor(issues, payload = null) {
    super(`Output contract validation failed: ${issues.join('; ')}`, {
      code: 'CONTRACT_VALIDATION_ERROR',
      details: { issues, payload },
    });
    this.name = 'ContractValidationError';
    this.issues = issues;
  }
}

export class BackendRequiredError extends AppServiceError {
  /**
   * Thrown when a backend-dependent action (such as mapping approve/reject)
   * is invoked without an active FastAPI backend.
   *
   * @param {string} action
   */
  constructor(action) {
    super(
      `"${action}" requires the FastAPI backend to persist human-review decisions. It is unavailable in mock mode.`,
      { code: 'BACKEND_REQUIRED', details: { action } },
    );
    this.name = 'BackendRequiredError';
    this.action = action;
  }
}
