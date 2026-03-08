/**
 * Recommendation Service
 *
 * Architecture: frontend-only, client-side scoring.
 *
 * Uses simple scoring rules to personalize song order based on
 * user preferences stored in local Zustand stores:
 *   - +2.0 if song.genre matches user preference
 *   - +1.5 if any song.mood matches user preference
 *   - +1.0 if song is from a followed artist
 *   - -0.5 if recently played (avoid repetition)
 *   - +0.0–0.5 random jitter
 *
 * No backend recommendation API is used or planned.
 */

import type { Song } from "@/types/song";
import { mockSongs } from "@/data/mockSongs";
import { MOCK_DELAY_MS } from "../config";

export interface RecommendationInput {
  userMoods: string[];
  userGenres: string[];
  followedUsernames: string[];
  recentSongIds: string[];
  limit?: number;
}

// ─── CLIENT-SIDE SCORING ─────────────────────────────────────────────

async function scoreAndRank(
  songs: Song[],
  input: RecommendationInput,
): Promise<Song[]> {
  const scored = songs.map((song) => {
    let score = 0;
    if (input.userGenres.includes(song.genre)) score += 2;
    if (song.moods.some((m) => input.userMoods.includes(m))) score += 1.5;
    if (input.followedUsernames.includes(song.username)) score += 1;
    if (input.recentSongIds.includes(song.id)) score -= 0.5;
    score += Math.random() * 0.5;
    return { song, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, input.limit ?? 10)
    .map((s) => s.song);
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

export async function getRecommendations(
  input: RecommendationInput,
): Promise<Song[]> {
  // Currently scores mock songs. When feed service provides real songs,
  // this function can accept them as a parameter instead.
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return scoreAndRank(mockSongs, input);
}
