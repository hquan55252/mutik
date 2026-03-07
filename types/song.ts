import type { MusicProvider } from "./provider";

export interface Song {
  id: string;
  title: string;
  artist: string;
  artistId: string;
  album: string;

  // ─── Provider ──────────────────────────────────────────────────────
  provider: MusicProvider;                            // primary source provider
  providerId: string;                                 // ID in the primary provider's system
  providerIds: Partial<Record<MusicProvider, string>>;// cross-provider ID map
  externalUrl: string | null;                         // deep-link to play on external service

  // ─── Audio / Playback ─────────────────────────────────────────────
  duration: number;           // full song duration in seconds
  snippetStart: number;       // where the 20–30s snippet starts
  snippetEnd: number;         // snippet end (snippetStart + snippet length)
  previewUrl: string | null;  // snippet audio URL (Spotify preview / CDN)
  fullUrl: string | null;     // full song URL when available
  spotifyId: string | null;   // Spotify track ID — kept for backward compat; prefer providerIds.spotify
  hasPreview: boolean;        // whether previewUrl points to a playable source
  hasFullTrack: boolean;      // whether fullUrl is available
  waveform: number[];         // normalized amplitude values 0–1 for waveform visualization (empty = no data)

  // ─── Visual ────────────────────────────────────────────────────────
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;

  // ─── Engagement ────────────────────────────────────────────────────
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  plays: number;

  // ─── Metadata ──────────────────────────────────────────────────────
  username: string;
  userAvatar: string;
  caption: string;
  genre: string;
  moods: string[];            // mood tags this song fits
}
