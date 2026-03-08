import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { AudiusTrackDTO, AudiusUserDTO } from "@/types/provider-dtos";

// Hardcoded palettes to map hashes to UI colors
const PALETTES = [
  ["#833ab4", "#fd1d1d", "#fcb045"], // Warm
  ["#1a2a6c", "#b21f1f", "#fdbb2d"], // Sunset
  ["#2193b0", "#6dd5ed", "#1DB954"], // Cool / Spotify Green
  ["#ff9966", "#ff5e62", "#ffb88c"], // Peach
  ["#56ab2f", "#a8e063", "#dcf4d9"], // Natural
];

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

export function normalizeAudiusTrack(dto: AudiusTrackDTO): Song {
  const hash = cyrb53(dto.id);
  const palette = PALETTES[hash % PALETTES.length];

  // Prefer the signed stream URL the API returns; fall back to constructed URL
  const streamUrl = dto.stream?.url
    ?? (dto.is_streamable
      ? `${process.env.NEXT_PUBLIC_AUDIUS_API_BASE_URL || "https://discoveryprovider.audius.co"}/v1/tracks/${dto.id}/stream?app_name=mutik`
      : null);

  return {
    id: `audius:track:${dto.id}`,
    title: dto.title,
    artist: dto.user.name,
    artistId: `audius:artist:${dto.user.id}`,
    album: "Single", // Audius tracks are generally singles in the basic endpoint
    
    provider: "audius",
    providerId: dto.id,
    providerIds: {
      audius: dto.id,
    },
    externalUrl: `https://audius.co${dto.permalink}`,
    
    duration: dto.duration,
    snippetStart: 0,
    snippetEnd: 30, // Default 30s preview
    previewUrl: streamUrl, // Audius allows full streams, so preview = full
    fullUrl: streamUrl,
    spotifyId: null,
    hasPreview: !!streamUrl,
    hasFullTrack: !!streamUrl,
    waveform: [],

    gradientFrom: palette[0],
    gradientVia: palette[1],
    gradientTo: palette[2],

    likes: dto.favorite_count || 0,
    comments: 0, // Not provided in track DTO usually
    saves: 0, 
    shares: dto.repost_count || 0,
    plays: dto.play_count || 0,

    username: dto.user.handle,
    userAvatar: dto.user.profile_picture?.["150x150"] || "/avatar.jpg",
    caption: dto.description || `Listen to ${dto.title}`,
    genre: dto.genre,
    moods: dto.mood ? [dto.mood] : [],
  };
}

export function normalizeAudiusArtist(dto: AudiusUserDTO): Artist {
  const hash = cyrb53(dto.id);
  const palette = PALETTES[hash % PALETTES.length];
  
  return {
    id: `audius:artist:${dto.id}`,
    name: dto.name,
    username: dto.handle,
    avatar: dto.profile_picture?.["150x150"] || (typeof dto.profile_picture === 'string' ? dto.profile_picture : dto.name.substring(0, 2).toUpperCase()),
    followers: dto.follower_count || 0,
    genre: [], 
    bio: dto.bio || "",
    verified: dto.is_verified || false,
    
    gradientFrom: palette[0],
    gradientTo: palette[2],
    
    provider: "audius",
    providerId: dto.id,
    providerIds: {
      audius: dto.id,
    },
    externalUrl: `https://audius.co/${dto.handle}`,
  };
}
