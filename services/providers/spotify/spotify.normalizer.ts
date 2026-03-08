import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { SpotifyTrackDTO, SpotifyArtistDTO } from "@/types/provider-dtos";

// Hardcoded palettes to map hashes to UI colors
const PALETTES = [
  ["#833ab4", "#fd1d1d", "#fcb045"], // Warm
  ["#1a2a6c", "#b21f1f", "#fdbb2d"], // Sunset
  ["#2193b0", "#6dd5ed", "#1DB954"], // Cool / Spotify Green
  ["#ff9966", "#ff5e62", "#ffb88c"], // Peach
  ["#56ab2f", "#a8e063", "#dcf4d9"], // Natural
];
// converting read-only provider data into our rich domain model
function cyrb53(str: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function getMockStats(id: string) {
  const hash = cyrb53(id);
  return {
    likes: (hash % 1000000) + 1000,
    comments: (hash % 5000) + 10,
    saves: (hash % 50000) + 100,
    shares: (hash % 10000) + 50,
    plays: (hash % 5000000) + 10000,
  };
}

export function normalizeSpotifyTrack(dto: SpotifyTrackDTO): Song {
  const stats = getMockStats(dto.id);
  const palette = PALETTES[stats.likes % PALETTES.length];
  const primaryArtist = dto.artists && dto.artists.length > 0 ? dto.artists[0] : null;

  return {
    id: `spotify:track:${dto.id}`,
    title: dto.name,
    artist: primaryArtist?.name || "Unknown Artist",
    artistId: `spotify:artist:${primaryArtist?.id}`,
    album: dto.album.name,
    
    provider: "spotify",
    providerId: dto.id,
    providerIds: {
      spotify: dto.id,
    },
    externalUrl: dto.external_urls?.spotify || null,
    
    duration: Math.floor(dto.duration_ms / 1000),
    snippetStart: 0,
    snippetEnd: 30, // Default 30s preview
    previewUrl: dto.preview_url,
    fullUrl: null, // Track playback requires premium SDK usually
    spotifyId: dto.id,
    hasPreview: !!dto.preview_url,
    hasFullTrack: false,
    waveform: [], // Optional field

    gradientFrom: palette[0],
    gradientVia: palette[1],
    gradientTo: palette[2],

    ...stats,

    username: primaryArtist?.name.toLowerCase().replace(/\s+/g, "_") || "user",
    userAvatar: "/avatar.jpg", // Mock or fallback
    caption: `Listen to ${dto.name}`,
    genre: "Pop", // Derived from artist usually, but fallback here
    moods: [], // Mock
  };
}

export function normalizeSpotifyArtist(dto: SpotifyArtistDTO): Artist {
  const hash = cyrb53(dto.id);
  const palette = PALETTES[hash % PALETTES.length];
  
  return {
    id: `spotify:artist:${dto.id}`,
    name: dto.name,
    username: dto.name.toLowerCase().replace(/\s+/g, "_"),
    avatar: dto.name.substring(0, 2).toUpperCase(),
    followers: dto.followers?.total || 0,
    genre: dto.genres || [],
    bio: "", // Spotify doesn't return bio in basic search
    verified: (dto.followers?.total || 0) > 10000, // Heuristic for UI
    
    gradientFrom: palette[0],
    gradientTo: palette[2],
    
    provider: "spotify",
    providerId: dto.id,
    providerIds: {
      spotify: dto.id,
    },
    externalUrl: dto.external_urls?.spotify || null,
  };
}
