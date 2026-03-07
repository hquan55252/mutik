/**
 * API Client
 *
 * TODO (backend): Set NEXT_PUBLIC_API_BASE_URL in .env.local
 * and uncomment the real fetch wrapper below.
 *
 * Ready for backend integration — just set the env var and switch
 * USE_MOCK_DATA to false in services/config.ts.
 *
 * All rawXxx methods return the full ApiEnvelope<T>.
 * The envelope helpers (unwrap / unwrapPaginated) strip the envelope.
 */

import type { ApiEnvelope, ApiError } from "@/types/contracts";

// ─── CONFIG ──────────────────────────────────────────────────────────
// const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

// ─── ERROR CLASS ─────────────────────────────────────────────────────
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

// ─── REAL API CLIENT (uncomment when backend is ready) ───────────────
/*
class ApiClient {
  private base: string;

  constructor(base: string) {
    this.base = base;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
    const res = await fetch(`${this.base}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        // TODO: Authorization: `Bearer ${getToken()}`,
        ...(init?.headers ?? {}),
      },
    });

    const envelope: ApiEnvelope<T> = await res.json();

    if (!res.ok && !envelope.error) {
      envelope.error = {
        code: "UNKNOWN",
        message: res.statusText,
        retryable: res.status >= 500,
      };
    }

    return envelope;
  }

  rawGet<T>(path: string) { return this.request<T>(path); }
  rawPost<T>(path: string, body: unknown) { return this.request<T>(path, { method: "POST", body: JSON.stringify(body) }); }
  rawPut<T>(path: string, body: unknown) { return this.request<T>(path, { method: "PUT", body: JSON.stringify(body) }); }
  rawDelete<T>(path: string) { return this.request<T>(path, { method: "DELETE" }); }
}

export const apiClient = new ApiClient(BASE_URL);
*/

// ─── STUB ─────────────────────────────────────────────────────────────
export const apiClient = null; // replace with real client above when ready
