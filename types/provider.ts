/**
 * Multi-Provider Architecture — Core Types
 *
 * Mutik aggregates music from multiple providers. Each provider has
 * different capabilities (streaming, search, metadata enrichment).
 * Songs and artists carry a canonical `provider` + `providerId` pair
 * that identifies the primary source, plus a `providerIds` map for
 * cross-referencing across providers.
 */

// ─── Provider Identity ─────────────────────────────────────────────

export type MusicProvider =
  | "spotify"
  | "audius"
  | "soundcloud"
  | "lastfm"
  | "apple_music";

/** A typed reference to an entity in a specific provider's system. */
export interface ProviderRef {
  provider: MusicProvider;
  id: string;
}

// ─── Provider Capabilities ─────────────────────────────────────────

export interface ProviderCapabilities {
  /** Can search for songs / artists. */
  search: boolean;
  /** Can provide full-length in-app streaming. */
  streamFull: boolean;
  /** Can provide snippet / preview streaming (~30 s). */
  streamPreview: boolean;
  /** Can enrich metadata (tags, images, bio). */
  enrichment: boolean;
  /** Can generate a deep-link to external app / website. */
  deepLink: boolean;
  /** Can sync the user's library (likes, playlists). */
  userLibrary: boolean;
}

// ─── Provider Configuration (runtime) ──────────────────────────────

export interface ProviderConfig {
  id: MusicProvider;
  enabled: boolean;
  label: string;
  color: string;
  capabilities: ProviderCapabilities;
  apiBaseUrl?: string;
  clientId?: string;
}

// ─── Playback Resolution ───────────────────────────────────────────

/**
 * Result of resolving how a song should be played.
 *
 * The resolver walks a priority list (full → snippet → external → unavailable)
 * and returns the first viable option.
 */
export type PlaybackResolution =
  | { type: "in_app_full";    url: string; provider: MusicProvider }
  | { type: "in_app_snippet"; url: string; startMs: number; endMs: number; provider: MusicProvider }
  | { type: "external_link";  url: string; provider: MusicProvider; label: string }
  | { type: "unavailable";    reason: string };

// ─── External URL Builders ─────────────────────────────────────────

const EXTERNAL_URL_TEMPLATES: Partial<Record<MusicProvider, (id: string) => string>> = {
  spotify:     (id) => `https://open.spotify.com/track/${id}`,
  audius:      (id) => `https://audius.co/tracks/${id}`,
  soundcloud:  (id) => `https://soundcloud.com/${id}`,
  apple_music: (id) => `https://music.apple.com/song/${id}`,
};

const PROVIDER_LABELS: Record<MusicProvider, string> = {
  spotify:     "Spotify",
  audius:      "Audius",
  soundcloud:  "SoundCloud",
  lastfm:      "Last.fm",
  apple_music: "Apple Music",
};

export function getProviderLabel(provider: MusicProvider): string {
  return PROVIDER_LABELS[provider];
}

export function buildExternalUrl(provider: MusicProvider, id: string): string | null {
  const builder = EXTERNAL_URL_TEMPLATES[provider];
  return builder ? builder(id) : null;
}
