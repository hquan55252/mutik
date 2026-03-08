/**
 * Song Service
 *
 * Architecture: frontend-only, provider-driven with mock fallback.
 *
 * Song retrieval uses the provider registry. Individual song lookup
 * resolves provider-qualified IDs via adapters. Mock data is used
 * for legacy IDs and when providers are unavailable.
 *
 * Like/save/share state is managed entirely by local Zustand stores
 * (library.ts) — no backend API calls.
 */

import type { Song } from "@/types/song";
import type { MusicProvider } from "@/types/provider";
import { mockSongs } from "@/data/mockSongs";
import { MOCK_DELAY_MS } from "../config";
// Import from barrel to ensure auto-registration
import { getProvider } from "../providers";

// ─── Song ID Resolution ─────────────────────────────────────────────

/**
 * Parse a provider-qualified ID.
 * Format: `<provider>:track:<providerTrackId>`
 */
function parseProviderSongId(id: string): { provider: MusicProvider; trackId: string } | null {
  const parts = id.split(":");
  if (parts.length >= 3 && parts[1] === "track") {
    return { provider: parts[0] as MusicProvider, trackId: parts.slice(2).join(":") };
  }
  return null;
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

/**
 * Fetch a single song by ID.
 * Handles both provider-qualified IDs (e.g. "audius:track:ZlwB7")
 * and legacy mock IDs (e.g. "s1").
 */
export async function getFullSong(songId: string): Promise<Song | null> {
  // Try provider-qualified resolution
  const parsed = parseProviderSongId(songId);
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
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return mockSongs.find((s) => s.id === songId) ?? null;
}
