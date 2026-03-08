import type { ProviderAdapter } from "../registry";
import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { SearchResponse } from "@/types/contracts";
import type { AudiusTrackDTO, AudiusUserDTO } from "@/types/provider-dtos";
import { normalizeAudiusTrack, normalizeAudiusArtist } from "./audius.normalizer";

const AUDIUS_API_BASE =
  process.env.NEXT_PUBLIC_AUDIUS_API_BASE_URL || "https://discoveryprovider.audius.co";
const APP_NAME = "mutik";

/**
 * Fetch real data from Audius public API.
 * Audius requires no auth — just an app_name query param.
 */
async function fetchAudiusTracks(query: string, limit: number): Promise<AudiusTrackDTO[]> {
  const url = `${AUDIUS_API_BASE}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=${limit}&app_name=${APP_NAME}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.data ?? []) as AudiusTrackDTO[];
}

async function fetchAudiusUsers(query: string, limit: number): Promise<AudiusUserDTO[]> {
  const url = `${AUDIUS_API_BASE}/v1/users/search?query=${encodeURIComponent(query)}&limit=${limit}&app_name=${APP_NAME}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.data ?? []) as AudiusUserDTO[];
}

/**
 * Fetch trending tracks from Audius.
 * Used by the feed service as the primary "For You" content source.
 */
export async function fetchAudiusTrending(limit = 20): Promise<Song[]> {
  try {
    const url = `${AUDIUS_API_BASE}/v1/tracks/trending?limit=${limit}&app_name=${APP_NAME}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const tracks = (json.data ?? []) as AudiusTrackDTO[];
    return tracks.map(normalizeAudiusTrack);
  } catch {
    return [];
  }
}

export const AudiusAdapter: ProviderAdapter = {
  id: "audius",

  async search(query: string, limit = 10): Promise<SearchResponse> {
    try {
      const [tracks, users] = await Promise.all([
        fetchAudiusTracks(query, limit),
        fetchAudiusUsers(query, limit),
      ]);

      const songs = tracks.map(normalizeAudiusTrack);
      const artists = users.map(normalizeAudiusArtist);

      return {
        songs,
        artists,
        genres: [],
        totalSongs: songs.length,
        totalArtists: artists.length,
      };
    } catch (e) {
      console.error("Audius search failed:", e);
      return { songs: [], artists: [], genres: [], totalSongs: 0, totalArtists: 0 };
    }
  },

  async getSong(id: string): Promise<Song | null> {
    try {
      const url = `${AUDIUS_API_BASE}/v1/tracks/${id}?app_name=${APP_NAME}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      return json.data ? normalizeAudiusTrack(json.data as AudiusTrackDTO) : null;
    } catch {
      return null;
    }
  },

  async getArtist(id: string): Promise<Artist | null> {
    try {
      const url = `${AUDIUS_API_BASE}/v1/users/${id}?app_name=${APP_NAME}`;
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = await res.json();
      return json.data ? normalizeAudiusArtist(json.data as AudiusUserDTO) : null;
    } catch {
      return null;
    }
  },

  async getStreamUrl(song: Song): Promise<string | null> {
    return song.fullUrl || song.previewUrl;
  },
};
