/**
 * Provider Adapter DTOs — raw API response shapes from external providers.
 *
 * These types represent the data AS RETURNED by each provider's API.
 * Normalizer functions (to be implemented per-provider) convert these
 * into our canonical Song / Artist types.
 *
 * When adding a new provider:
 *   1. Add its DTO types here
 *   2. Add a normalizer in services/providers/<name>/normalizer.ts
 *   3. Add its config in services/config.ts
 *   4. Register it in the provider registry
 */

// ═════════════════════════════════════════════════════════════════════
//  SPOTIFY
// ═════════════════════════════════════════════════════════════════════

export interface SpotifyImageDTO {
  url: string;
  width: number;
  height: number;
}

export interface SpotifyArtistRefDTO {
  id: string;
  name: string;
  external_urls: { spotify: string };
}

export interface SpotifyAlbumDTO {
  id: string;
  name: string;
  images: SpotifyImageDTO[];
  release_date: string;
  album_type: "album" | "single" | "compilation";
}

export interface SpotifyTrackDTO {
  id: string;
  name: string;
  artists: SpotifyArtistRefDTO[];
  album: SpotifyAlbumDTO;
  duration_ms: number;
  preview_url: string | null;
  external_urls: { spotify: string };
  popularity: number;
  explicit: boolean;
  track_number: number;
  disc_number: number;
  is_playable?: boolean;
  uri: string;
}

export interface SpotifyArtistDTO {
  id: string;
  name: string;
  genres: string[];
  images: SpotifyImageDTO[];
  followers: { total: number };
  popularity: number;
  external_urls: { spotify: string };
  uri: string;
}

export interface SpotifySearchResponseDTO {
  tracks?: { items: SpotifyTrackDTO[]; total: number };
  artists?: { items: SpotifyArtistDTO[]; total: number };
}

// ═════════════════════════════════════════════════════════════════════
//  AUDIUS
// ═════════════════════════════════════════════════════════════════════

export interface AudiusArtworkDTO {
  "150x150"?: string;
  "480x480"?: string;
  "1000x1000"?: string;
}

export interface AudiusUserDTO {
  id: string;
  name: string;
  handle: string;
  bio?: string;
  profile_picture?: AudiusArtworkDTO;
  cover_photo?: AudiusArtworkDTO;
  follower_count: number;
  track_count: number;
  is_verified: boolean;
}

export interface AudiusTrackDTO {
  id: string;
  title: string;
  user: AudiusUserDTO;
  duration: number;        // seconds
  artwork?: AudiusArtworkDTO;
  description?: string;
  genre: string;
  mood?: string;
  tags?: string;
  play_count: number;
  favorite_count: number;
  repost_count: number;
  permalink: string;       // e.g. "/handle/slug"
  is_streamable: boolean;
  stream?: { url: string; mirrors?: string[] };  // signed stream URL from API
}

export interface AudiusSearchResponseDTO {
  data: AudiusTrackDTO[] | AudiusUserDTO[];
}

// ═════════════════════════════════════════════════════════════════════
//  SOUNDCLOUD
// ═════════════════════════════════════════════════════════════════════

export interface SoundCloudUserDTO {
  id: number;
  username: string;
  full_name: string;
  avatar_url: string;
  permalink_url: string;
  followers_count: number;
  track_count: number;
  description?: string;
}

export interface SoundCloudTrackDTO {
  id: number;
  title: string;
  user: SoundCloudUserDTO;
  duration: number;
  artwork_url: string | null;
  stream_url: string;
  permalink_url: string;
  genre: string;
  tag_list: string;
  playback_count: number;
  favoritings_count: number;
  comment_count: number;
  description?: string;
  streamable: boolean;
}

export interface SoundCloudSearchResponseDTO {
  collection: SoundCloudTrackDTO[];
  total_results: number;
  next_href: string | null;
}

// ═════════════════════════════════════════════════════════════════════
//  LAST.FM
// ═════════════════════════════════════════════════════════════════════

export interface LastfmImageDTO {
  "#text": string;
  size: "small" | "medium" | "large" | "extralarge" | "mega" | "";
}

export interface LastfmTagDTO {
  name: string;
  url: string;
}

export interface LastfmTrackDTO {
  name: string;
  mbid?: string;
  url: string;
  duration: string;
  listeners: string;
  playcount: string;
  artist: { name: string; mbid?: string; url: string };
  album?: { title: string; image: LastfmImageDTO[] };
  toptags?: { tag: LastfmTagDTO[] };
}

export interface LastfmArtistDTO {
  name: string;
  mbid?: string;
  url: string;
  image: LastfmImageDTO[];
  listeners: string;
  playcount: string;
  bio?: { summary: string; content: string };
  tags?: { tag: LastfmTagDTO[] };
  similar?: { artist: { name: string; url: string; image: LastfmImageDTO[] }[] };
}

export interface LastfmSearchResponseDTO {
  results: {
    trackmatches?: { track: LastfmTrackDTO[] };
    artistmatches?: { artist: LastfmArtistDTO[] };
    "opensearch:totalResults": string;
  };
}

// ═════════════════════════════════════════════════════════════════════
//  APPLE MUSIC
// ═════════════════════════════════════════════════════════════════════

export interface AppleMusicArtworkDTO {
  url: string;
  width: number;
  height: number;
  bgColor?: string;
  textColor1?: string;
  textColor2?: string;
}

export interface AppleMusicTrackDTO {
  id: string;
  type: "songs";
  attributes: {
    name: string;
    artistName: string;
    albumName: string;
    durationInMillis: number;
    previews: { url: string }[];
    artwork: AppleMusicArtworkDTO;
    genreNames: string[];
    url: string;
    isrc?: string;
    releaseDate?: string;
  };
  relationships?: {
    artists?: { data: { id: string; type: "artists" }[] };
  };
}

export interface AppleMusicArtistDTO {
  id: string;
  type: "artists";
  attributes: {
    name: string;
    genreNames: string[];
    artwork?: AppleMusicArtworkDTO;
    url: string;
  };
}

export interface AppleMusicSearchResponseDTO {
  results: {
    songs?: { data: AppleMusicTrackDTO[] };
    artists?: { data: AppleMusicArtistDTO[] };
  };
}
