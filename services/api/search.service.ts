/**
 * Search Service
 *
 * Endpoints:
 *   GET /search?q=...&type=...  → SearchResponse
 *   GET /search/genres          → string[]
 *   GET /search/trending        → Song[]
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type { Song } from "@/types/song";
import type {
  SearchRequest,
  SearchResponse,
  ApiEnvelope,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { mockArtists } from "@/data/mockArtists";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, unwrap } from "./envelope";

// Re-export for backward compat
export type GroupedSearchResult = SearchResponse;

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function searchAllRaw(req: SearchRequest): Promise<ApiEnvelope<SearchResponse>> {
  const params = new URLSearchParams();
  params.set("q", req.q);
  if (req.type?.length) params.set("type", req.type.join(","));
  if (req.genre) params.set("genre", req.genre);
  if (req.mood) params.set("mood", req.mood);
  if (req.limit) params.set("limit", String(req.limit));
  if (req.offset) params.set("offset", String(req.offset));
  return apiClient!.rawGet(`/search?${params}`);
}
async function getGenreTagsRaw(): Promise<ApiEnvelope<string[]>> {
  return apiClient!.rawGet("/search/genres");
}
async function getTrendingSongsRaw(): Promise<ApiEnvelope<Song[]>> {
  return apiClient!.rawGet("/search/trending");
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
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
  return unwrap(await searchAllMock({ q: query }));
}

export async function searchSongs(query: string): Promise<Song[]> {
  const result = await searchAll(query);
  return result.songs;
}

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
