/**
 * Application & Provider Configuration
 *
 * Architecture: frontend-only, provider-driven.
 * Reads from environment variables at module load time.
 * All NEXT_PUBLIC_ vars are inlined by Next.js at build time.
 */

import type { MusicProvider, ProviderConfig } from "@/types/provider";

// ─── Core ──────────────────────────────────────────────────────────

export const USE_MOCK_DATA =
  process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

export const MOCK_DELAY_MS = 300;

// Note: No app-owned API_BASE_URL — all data comes from third-party providers.

export const DEFAULT_SNIPPET_DURATION = Number(
  process.env.NEXT_PUBLIC_DEFAULT_SNIPPET_DURATION ?? "30",
);

export const PREFER_FULL_STREAM =
  process.env.NEXT_PUBLIC_PLAYBACK_PREFER_FULL_STREAM !== "false";

// ─── Provider Configurations ───────────────────────────────────────

export const PROVIDER_CONFIGS: Record<MusicProvider, ProviderConfig> = {
  spotify: {
    id: "spotify",
    enabled: process.env.NEXT_PUBLIC_ENABLE_SPOTIFY === "true",
    label: "Spotify",
    color: "#1DB954",
    capabilities: {
      search: true,
      streamFull: false,
      streamPreview: true,
      enrichment: false,
      deepLink: true,
      userLibrary: true,
    },
    apiBaseUrl: "https://api.spotify.com/v1",
    clientId: process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID,
  },

  audius: {
    id: "audius",
    enabled: process.env.NEXT_PUBLIC_ENABLE_AUDIUS === "true",
    label: "Audius",
    color: "#CC0FE0",
    capabilities: {
      search: true,
      streamFull: true,
      streamPreview: true,
      enrichment: false,
      deepLink: true,
      userLibrary: false,
    },
    apiBaseUrl:
      process.env.NEXT_PUBLIC_AUDIUS_API_BASE_URL ??
      "https://discoveryprovider.audius.co",
  },

  soundcloud: {
    id: "soundcloud",
    enabled: process.env.NEXT_PUBLIC_ENABLE_SOUNDCLOUD === "true",
    label: "SoundCloud",
    color: "#FF5500",
    capabilities: {
      search: true,
      streamFull: false,
      streamPreview: true,
      enrichment: false,
      deepLink: true,
      userLibrary: false,
    },
    apiBaseUrl:
      process.env.NEXT_PUBLIC_SOUNDCLOUD_API_BASE_URL ??
      "https://api.soundcloud.com",
    clientId: process.env.NEXT_PUBLIC_SOUNDCLOUD_CLIENT_ID,
  },

  lastfm: {
    id: "lastfm",
    enabled: process.env.NEXT_PUBLIC_ENABLE_LASTFM === "true",
    label: "Last.fm",
    color: "#D51007",
    capabilities: {
      search: true,
      streamFull: false,
      streamPreview: false,
      enrichment: true,
      deepLink: true,
      userLibrary: false,
    },
    apiBaseUrl:
      process.env.NEXT_PUBLIC_LASTFM_API_BASE_URL ??
      "https://ws.audioscrobbler.com/2.0",
    clientId: process.env.NEXT_PUBLIC_LASTFM_API_KEY,
  },

  apple_music: {
    id: "apple_music",
    enabled: process.env.NEXT_PUBLIC_ENABLE_APPLE_MUSIC === "true",
    label: "Apple Music",
    color: "#FA243C",
    capabilities: {
      search: true,
      streamFull: false,
      streamPreview: true,
      enrichment: false,
      deepLink: true,
      userLibrary: true,
    },
    apiBaseUrl: "https://api.music.apple.com/v1",
  },
};

// ─── Helpers ───────────────────────────────────────────────────────

export function getProviderConfig(provider: MusicProvider): ProviderConfig {
  return PROVIDER_CONFIGS[provider];
}

export function getEnabledProviders(): MusicProvider[] {
  return (Object.keys(PROVIDER_CONFIGS) as MusicProvider[]).filter(
    (id) => PROVIDER_CONFIGS[id].enabled,
  );
}

/**
 * Ordered list of providers to query during search.
 * Read from NEXT_PUBLIC_SEARCH_PROVIDER_ORDER, falls back to all enabled.
 */
export function getSearchProviderOrder(): MusicProvider[] {
  const raw = process.env.NEXT_PUBLIC_SEARCH_PROVIDER_ORDER;
  if (!raw) return getEnabledProviders().filter((p) => PROVIDER_CONFIGS[p].capabilities.search);
  return raw.split(",").map((s) => s.trim()) as MusicProvider[];
}

/**
 * Ordered list of providers used for metadata enrichment.
 */
export function getEnrichmentProviderOrder(): MusicProvider[] {
  const raw = process.env.NEXT_PUBLIC_ENRICHMENT_PROVIDER_ORDER;
  if (!raw) return getEnabledProviders().filter((p) => PROVIDER_CONFIGS[p].capabilities.enrichment);
  return raw.split(",").map((s) => s.trim()) as MusicProvider[];
}
