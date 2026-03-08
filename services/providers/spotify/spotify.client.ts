import type { ProviderAdapter } from "../registry";
import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { SearchResponse } from "@/types/contracts";
import type { SpotifySearchResponseDTO, SpotifyTrackDTO, SpotifyArtistDTO } from "@/types/provider-dtos";
import { normalizeSpotifyTrack, normalizeSpotifyArtist } from "./spotify.normalizer";

// In production, we would use real fetching mechanisms with tokens
// Since this is a refactor towards production without all credentials yet,
// we will stub the actual fetch to the Spotify Search API.
async function fetchSpotifySearch(query: string, limit: number): Promise<SpotifySearchResponseDTO> {
  const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
  if (!clientId) {
    console.warn("Spotify client ID not configured. Returning empty results.");
    return { tracks: { items: [], total: 0 }, artists: { items: [], total: 0 } };
  }
  
  // TODO: Implement actual Spotify API Client Credentials flow and fetch
  // Example: 
  // const token = await getSpotifyAccessToken();
  // const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track,artist&limit=${limit}`, {
  //   headers: { Authorization: `Bearer ${token}` }
  // });
  // return res.json();
  
  return { tracks: { items: [], total: 0 }, artists: { items: [], total: 0 } };
}

export const SpotifyAdapter: ProviderAdapter = {
  id: "spotify",

  async search(query: string, limit = 10): Promise<SearchResponse> {
    try {
      const raw = await fetchSpotifySearch(query, limit);
      
      const rawTracks = raw.tracks?.items || [];
      const rawArtists = raw.artists?.items || [];
      
      const songs = rawTracks.map(normalizeSpotifyTrack);
      const artists = rawArtists.map(normalizeSpotifyArtist);
      
      return {
        songs,
        artists,
        genres: [], // Spotify search doesn't return standalone genres
        totalSongs: raw.tracks?.total || songs.length,
        totalArtists: raw.artists?.total || artists.length,
      };
    } catch (e) {
      console.error("Spotify search failed", e);
      return { songs: [], artists: [], genres: [], totalSongs: 0, totalArtists: 0 };
    }
  },

  async getSong(id: string): Promise<Song | null> {
    // TODO: Implement single track fetch
    // const res = await fetch(`https://api.spotify.com/v1/tracks/${id}`);
    return null;
  },

  async getArtist(id: string): Promise<Artist | null> {
    // TODO: Implement single artist fetch
    // const res = await fetch(`https://api.spotify.com/v1/artists/${id}`);
    return null;
  },

  async getStreamUrl(song: Song): Promise<string | null> {
    // Spotify doesn't provide full stream URLs directly via basic API without Premium Web Playback SDK
    return null; 
  }
};
