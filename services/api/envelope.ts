/**
 * Envelope helpers for mock services.
 *
 * Mock services use wrapOk / wrapPaginated / wrapError to produce
 * responses shaped EXACTLY like the real backend will.
 *
 * Service callers use unwrap() to extract .data and throw on errors.
 * This ensures mock and real paths use identical types.
 */

import type { ApiEnvelope, PaginationMeta, ApiError } from "@/types/contracts";

let counter = 0;
function nextRequestId(): string {
  return `mock-${++counter}-${Date.now().toString(36)}`;
}

function baseMeta() {
  return { requestId: nextRequestId(), timestamp: new Date().toISOString() };
}

/** Wrap data in a successful envelope (no pagination). */
export function wrapOk<T>(data: T): ApiEnvelope<T> {
  return { data, meta: baseMeta() };
}

/** Wrap data with cursor-based pagination metadata. */
export function wrapPaginated<T>(
  data: T,
  pagination: PaginationMeta,
): ApiEnvelope<T> {
  return { data, meta: baseMeta(), pagination };
}

/** Create an error envelope. */
export function wrapError<T>(
  data: T,
  error: ApiError,
): ApiEnvelope<T> {
  return { data, meta: baseMeta(), error };
}

/**
 * Unwrap an envelope — extracts .data and throws on .error.
 *
 * This is the ONLY function service callers should use.
 * It works identically for mock envelopes and real API envelopes.
 */
export function unwrap<T>(envelope: ApiEnvelope<T>): T {
  if (envelope.error) {
    const err = new Error(envelope.error.message) as Error & {
      code: string;
      retryable: boolean;
      retryAfterMs?: number;
    };
    err.code = envelope.error.code;
    err.retryable = envelope.error.retryable;
    err.retryAfterMs = envelope.error.retryAfterMs;
    throw err;
  }
  return envelope.data;
}

/**
 * Unwrap and also return pagination metadata.
 */
export function unwrapPaginated<T>(envelope: ApiEnvelope<T>): {
  data: T;
  pagination: PaginationMeta;
} {
  const data = unwrap(envelope);
  return {
    data,
    pagination: envelope.pagination ?? {
      cursor: null,
      hasMore: false,
      limit: 0,
    },
  };
}
