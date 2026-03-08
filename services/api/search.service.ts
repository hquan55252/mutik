/**
 * Search Service
 *
 * This service implements the multi-provider search architecture.
 * It queries multiple registered providers in parallel, merges and dedupes the results,
 * and falls back to mock data if no providers are enabled or if mock mode is forced.
 *
 * Endpoints:
 *   GET /search?q=...&type=...  → SearchResponse
 *   GET /search/genres          → string[]
 *   GET /search/trending        → Song[]
 */

import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type { MusicProvider } from "@/types/provider";
import type {
  SearchRequest,
  SearchResponse,
  ApiEnvelope,
} from "@/types/contracts";

import { mockSongs } from "@/data/mockSongs";
import { mockArtists } from "@/data/mockArtists";
import { MOCK_DELAY_MS, USE_MOCK_DATA, getSearchProviderOrder, getProviderConfig } from "../config";
import { wrapOk, unwrap } from "./envelope";
// Import from barrel — this triggers auto-registration of all providers
import { getProvider } from "../providers";

// Re-export for backward compat
export type GroupedSearchResult = SearchResponse;

// ─── UTILS: MERGE AND DEDUPE ─────────────────────────────────────────

// Simple deduplication based on normalized titles/names across providers
// In a real production environment, this would use fuzzy matching or ISRC codes

function dedupeSongs(songs: Song[]): Song[] {
  const seen = new Set<string>();
  const deduped: Song[] = [];
  
  for (const song of songs) {
    // Simple normalization key: lowercase title + artist
    const key = `${song.title.toLowerCase().trim()}|${song.artist.toLowerCase().trim()}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(song);
    } else {
      // TODO: Merge provider IDs if song already exists (cross-provider linking)
    }
  }
  return deduped;
}

function dedupeArtists(artists: Artist[]): Artist[] {
  const seen = new Set<string>();
  const deduped: Artist[] = [];
  
  for (const artist of artists) {
    const key = artist.name.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(artist);
    }
  }
  return deduped;
}

// ─── REAL / ORCHESTRATED API ─────────────────────────────────────────

async function searchAllReal(req: SearchRequest): Promise<ApiEnvelope<SearchResponse>> {
  if (!req.q.trim()) {
    return wrapOk<SearchResponse>({ songs: [], artists: [], genres: [], totalSongs: 0, totalArtists: 0 });
  }

  // Get ordered list of providers from config
  const providerOrder = getSearchProviderOrder()
    .filter(p => getProviderConfig(p)?.enabled && getProviderConfig(p)?.capabilities?.search);

  if (providerOrder.length === 0) {
    // Fallback fully to mock if no active search providers config
    return searchAllMock(req);
  }

  // Fetch from all enabled providers in parallel
  const fetches = providerOrder.map(async (providerId) => {
    const adapter = getProvider(providerId);
    if (!adapter) return null;
    try {
      return await adapter.search(req.q, req.limit || 10);
    } catch (e) {
      console.warn(`Provider ${providerId} search failed:`, e);
      return null;
    }
  });

  const results = await Promise.all(fetches);

  // Merge results
  let allSongs: Song[] = [];
  let allArtists: Artist[] = [];
  let allGenres: string[] = [];
  
  for (const res of results) {
    if (!res) continue;
    allSongs.push(...res.songs);
    allArtists.push(...res.artists);
    allGenres.push(...res.genres);
  }

  // Dedupe
  const dedupedSongs = dedupeSongs(allSongs);
  const dedupedArtists = dedupeArtists(allArtists);
  
  // Extract unique genres from songs if providers didn't return explicit genres
  if (allGenres.length === 0) {
    const songGenres = dedupedSongs.map(s => s.genre).filter(Boolean);
    allGenres = [...new Set(songGenres)];
  }

  return wrapOk<SearchResponse>({
    songs: dedupedSongs,
    artists: dedupedArtists,
    genres: allGenres,
    totalSongs: dedupedSongs.length, // May not match true backend total, but accurate for merged UI
    totalArtists: dedupedArtists.length,
  });
}

// ─── MOCK FULL BACKUP ────────────────────────────────────────────────

async function searchAllMock(req: SearchRequest): Promise<ApiEnvelope<SearchResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  if (!req.q.trim()) {
    return wrapOk<SearchResponse>({
      songs: [],
      artists: [],
      genres: [],
      totalSongs: 0,
      totalArtists: 0,
    });
  }

  const q = req.q.toLowerCase();

  const songs = mockSongs.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q) ||
      s.username.toLowerCase().includes(q),
  );

  const artists = mockArtists.filter(
    (a) =>
      a.name.toLowerCase().includes(q) ||
      a.username.toLowerCase().includes(q) ||
      a.genre.some((g) => g.toLowerCase().includes(q)),
  );

  const allGenres = [...new Set(mockSongs.map((s) => s.genre))];
  const genres = allGenres.filter((g) => g.toLowerCase().includes(q));

  return wrapOk<SearchResponse>({
    songs,
    artists,
    genres,
    totalSongs: songs.length,
    totalArtists: artists.length,
  });
}

async function getGenreTagsMock(): Promise<ApiEnvelope<string[]>> {
  return wrapOk([...new Set(mockSongs.map((s) => s.genre))]);
}

async function getTrendingSongsMock(): Promise<ApiEnvelope<Song[]>> {
  return wrapOk(
    [...mockSongs].sort((a, b) => b.likes - a.likes).slice(0, 4),
  );
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

export async function searchAll(query: string): Promise<SearchResponse> {
  const req = { q: query };
  const res = USE_MOCK_DATA ? await searchAllMock(req) : await searchAllReal(req);
  return unwrap(res);
}

export async function searchSongs(query: string): Promise<Song[]> {
  const result = await searchAll(query);
  return result.songs;
}

// These endpoints are mostly static/trending, so they map directly to mock for now
// until a real trending provider aggregator is implemented.
export function getGenreTags(): string[] {
  return unwrap(getGenreTagsSync());
}

export function getTrendingSongs(): Song[] {
  return unwrap(getTrendingSongsSync());
}

function getGenreTagsSync(): ApiEnvelope<string[]> {
  return wrapOk([...new Set(mockSongs.map((s) => s.genre))]);
}

function getTrendingSongsSync(): ApiEnvelope<Song[]> {
  return wrapOk([...mockSongs].sort((a, b) => b.likes - a.likes).slice(0, 4));
}
