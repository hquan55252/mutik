/**
 * Profile Service
 *
 * Architecture: frontend-only, local-persistence + provider-driven.
 *
 * - User profile is a static local construct (no custom backend).
 * - Library (liked/saved/recent songs) resolves IDs from local Zustand stores
 *   by calling provider adapters for provider-qualified IDs (e.g. `audius:track:ZlwB7`)
 *   and falling back to mock data for legacy IDs.
 * - Followed artists are stored locally via the social store.
 */

import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { MusicProvider } from "@/types/provider";
import type {
  GetProfileResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { mockArtists } from "@/data/mockArtists";
import { MOCK_DELAY_MS } from "../config";
// Import from barrel to ensure auto-registration
import { getProvider } from "../providers";

// Re-export legacy shapes for backward compat
export type UserProfile = GetProfileResponse;
export interface ProfileLibrary {
  likedSongs: Song[];
  savedSongs: Song[];
  recentSongs: Song[];
  followedArtists: Artist[];
}

// ─── Static local profile ────────────────────────────────────────────

export const MOCK_USER_PROFILE: GetProfileResponse = {
  id: "user-1",
  displayName: "Melody Fan",
  username: "@melodyfan",
  avatar: "MF",
  bio: "Âm nhạc là ngôn ngữ của tâm hồn",
  followers: 142,
  following: 28,
  totalLikes: 892000,
  preferences: {
    moods: ["Chill", "Focus"],
    genres: ["Pop", "R&B"],
    onboardingCompleted: true,
  },
};

// ─── Song ID Resolver ────────────────────────────────────────────────

/**
 * Parse a provider-qualified ID.
 * Format: `<provider>:track:<providerTrackId>`
 * Examples:
 *   "audius:track:ZlwB7" → { provider: "audius", trackId: "ZlwB7" }
 *   "spotify:track:abc"  → { provider: "spotify", trackId: "abc" }
 * Returns null for legacy/mock IDs like "s1", "s2".
 */
function parseProviderSongId(id: string): { provider: MusicProvider; trackId: string } | null {
  const parts = id.split(":");
  if (parts.length >= 3 && parts[1] === "track") {
    return { provider: parts[0] as MusicProvider, trackId: parts.slice(2).join(":") };
  }
  return null;
}

/**
 * Resolve a list of song IDs into canonical Song objects.
 * - Provider-qualified IDs are resolved via the provider registry.
 * - Legacy mock IDs are resolved from mockSongs.
 * - Unresolvable IDs are silently dropped.
 */
async function resolveSongIds(ids: string[]): Promise<Song[]> {
  if (ids.length === 0) return [];

  const results: (Song | null)[] = await Promise.all(
    ids.map(async (id) => {
      // Try provider-qualified resolution first
      const parsed = parseProviderSongId(id);
      if (parsed) {
        const adapter = getProvider(parsed.provider);
        if (adapter?.getSong) {
          try {
            return await adapter.getSong(parsed.trackId);
          } catch {
            return null;
          }
        }
        return null;
      }

      // Legacy mock fallback
      return mockSongs.find((s) => s.id === id) ?? null;
    }),
  );

  return results.filter(Boolean) as Song[];
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

export async function getUserProfile(): Promise<GetProfileResponse> {
  // Profile is a static local construct. No backend call.
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return MOCK_USER_PROFILE;
}

export async function getLibrary(
  likedIds: string[],
  savedIds: string[],
  recentIds: string[],
): Promise<ProfileLibrary> {
  // Resolve IDs in parallel — provider songs fetched from APIs, mock songs from local data
  const [likedSongs, savedSongs, recentSongs] = await Promise.all([
    resolveSongIds(likedIds),
    resolveSongIds(savedIds),
    resolveSongIds(recentIds),
  ]);

  return {
    likedSongs,
    savedSongs,
    recentSongs,
    followedArtists: mockArtists.slice(0, 4), // TODO: resolve from provider adapters
  };
}

export async function updateProfile(
  _userId: string,
  data: UpdateProfileRequest,
): Promise<UpdateProfileResponse> {
  // Local-only profile update
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return {
    profile: { ...MOCK_USER_PROFILE, ...data },
  };
}
