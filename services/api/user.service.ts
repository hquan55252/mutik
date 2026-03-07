/**
 * User / Preferences Service
 *
 * Endpoints:
 *   POST /user/preferences → SavePreferencesResponse
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type {
  SavePreferencesRequest,
  SavePreferencesResponse,
  ApiEnvelope,
} from "@/types/contracts";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, unwrap } from "./envelope";

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function saveUserPreferencesRaw(req: SavePreferencesRequest): Promise<ApiEnvelope<SavePreferencesResponse>> {
  return apiClient!.rawPost("/user/preferences", req);
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
async function saveUserPreferencesMock(
  req: SavePreferencesRequest,
): Promise<ApiEnvelope<SavePreferencesResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return wrapOk<SavePreferencesResponse>({
    success: true,
    preferences: {
      moods: req.moods,
      genres: req.genres,
      onboardingCompleted: true,
    },
  });
}

// ─── PUBLIC API ──────────────────────────────────────────────────────
export async function saveUserPreferences(
  moods: string[],
  genres: string[],
): Promise<SavePreferencesResponse> {
  return unwrap(await saveUserPreferencesMock({ moods, genres }));
}
