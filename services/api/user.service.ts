/**
 * User / Preferences Service
 *
 * Architecture: frontend-only, local persistence.
 *
 * User preferences (moods, genres, onboarding) are stored in the
 * preferences Zustand store with localStorage persistence.
 * This service exists for backward compatibility with components
 * that call saveUserPreferences as an async action.
 */

import type {
  SavePreferencesRequest,
  SavePreferencesResponse,
} from "@/types/contracts";

// ─── PUBLIC API ──────────────────────────────────────────────────────

/**
 * Save user preferences.
 * In the frontend-only architecture, this is a no-op confirmation —
 * actual persistence happens via the zustand/persist middleware
 * in the preferences store.
 */
export async function saveUserPreferences(
  moods: string[],
  genres: string[],
): Promise<SavePreferencesResponse> {
  return {
    success: true,
    preferences: {
      moods,
      genres,
      onboardingCompleted: true,
    },
  };
}
