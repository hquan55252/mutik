/**
 * Recommendation Service
 *
 * Endpoints:
 *   POST /recommendations → GetRecommendationsResponse
 *
 * Currently uses mock scoring rules:
 *   - +2.0 if song.genre matches user preference
 *   - +1.5 if any song.mood matches user preference
 *   - +1.0 if song is from a followed artist
 *   - -0.5 if recently played (avoid repetition)
 *   - +0.0–0.5 random jitter
 *
 * TODO (backend): Replace with real ML/API recommendation endpoint.
 *   The backend should accept GetRecommendationsRequest (session context
 *   is read server-side from the auth token). Mock sends preferences
 *   explicitly to simulate what the backend already has access to.
 */

import type { Song } from "@/types/song";
import type {
  GetRecommendationsResponse,
  ApiEnvelope,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, unwrap } from "./envelope";

export interface RecommendationInput {
  userMoods: string[];
  userGenres: string[];
  followedUsernames: string[];
  recentSongIds: string[];
  limit?: number;
}

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function getRecommendationsRaw(
  req: GetRecommendationsRequest,
): Promise<ApiEnvelope<GetRecommendationsResponse>> {
  return apiClient!.rawPost("/recommendations", req);
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
async function getRecommendationsMock(
  input: RecommendationInput,
): Promise<ApiEnvelope<GetRecommendationsResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const scored = mockSongs.map((song) => {
    let score = 0;
    if (input.userGenres.includes(song.genre)) score += 2;
    if (song.moods.some((m) => input.userMoods.includes(m))) score += 1.5;
    if (input.followedUsernames.includes(song.username)) score += 1;
    if (input.recentSongIds.includes(song.id)) score -= 0.5;
    score += Math.random() * 0.5;
    return { song, score };
  });

  const songs = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, input.limit ?? 10)
    .map((s) => s.song);

  return wrapOk<GetRecommendationsResponse>({
    songs,
    metadata: {
      algorithm: "mock-scoring-v1",
      generatedAt: new Date().toISOString(),
    },
  });
}

// ─── PUBLIC API ──────────────────────────────────────────────────────
export async function getRecommendations(
  input: RecommendationInput,
): Promise<Song[]> {
  const res = unwrap(await getRecommendationsMock(input));
  return res.songs;
}
