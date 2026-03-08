/**
 * API Client Utilities
 *
 * Architecture: frontend-only. No custom app backend.
 * This file retains only the ApiRequestError class used by
 * the envelope helpers. The full fetch-based API client has been
 * removed — all provider communication goes through provider adapters.
 */

import type { ApiError } from "@/types/contracts";

export class ApiRequestError extends Error {
  code: string;
  retryable: boolean;
  retryAfterMs?: number;

  constructor(err: ApiError) {
    super(err.message);
    this.code = err.code;
    this.retryable = err.retryable;
    this.retryAfterMs = err.retryAfterMs;
  }
}
