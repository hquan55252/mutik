/**
 * Feed Service
 *
 * Architecture: frontend-only, provider-driven with mock fallback.
 *
 * "For You" feed:
 *   - When providers are enabled: fetches trending tracks from Audius
 *     and applies lightweight client-side scoring based on user preferences.
 *   - When USE_MOCK_DATA is true or providers fail: falls back to mock data.
 *
 * "Following" feed:
 *   - Filters by followed usernames. Currently mock-only since Audius
 *     doesn't have a "following" concept for anonymous users.
 *   - Falls back gracefully to empty when no follows match.
 */

import type {
  GetFeedRequest, GetFeedResponse,
  FeedItemContract,
} from "@/types/contracts";
import type { Song } from "@/types/song";
import { mockSongs } from "@/data/mockSongs";
import { USE_MOCK_DATA, MOCK_DELAY_MS } from "../config";
import { fetchAudiusTrending } from "../providers/audius/audius.client";

// ─── PROVIDER-DRIVEN FEED ────────────────────────────────────────────

const DEFAULT_LIMIT = 10;

/** Cache trending results for 5 minutes to avoid hammering the API */
let trendingCache: { songs: Song[]; timestamp: number } | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000;

async function fetchTrendingSongs(): Promise<Song[]> {
  // Return cache if fresh
  if (trendingCache && Date.now() - trendingCache.timestamp < CACHE_TTL_MS) {
    return trendingCache.songs;
  }

  const songs = await fetchAudiusTrending(30);
  if (songs.length > 0) {
    trendingCache = { songs, timestamp: Date.now() };
  }
  return songs;
}

function scoreForYou(songs: Song[]): FeedItemContract[] {
  return songs.map((s) => {
    // Simple relevance scoring: streamable tracks rank higher
    let score = 0.5;
    if (s.hasFullTrack) score += 0.3;
    if (s.plays > 1000) score += 0.1;
    if (s.likes > 100) score += 0.1;
    return { song: s, score, reason: "Xu hướng trên Audius" };
  }).sort((a, b) => b.score - a.score);
}

async function getForYouFeedReal(
  req: GetFeedRequest,
): Promise<FeedResult> {
  const limit = req.limit ?? DEFAULT_LIMIT;
  const cursorIndex = req.cursor ? parseInt(req.cursor, 10) : 0;

  const songs = await fetchTrendingSongs();

  // If provider returns nothing, fall back to mock
  if (songs.length === 0) {
    return getForYouFeedMock(req);
  }

  const scored = scoreForYou(songs);
  const page = scored.slice(cursorIndex, cursorIndex + limit);
  const nextIndex = cursorIndex + limit;

  return {
    items: page,
    nextCursor: nextIndex < scored.length ? String(nextIndex) : null,
    hasMore: nextIndex < scored.length,
  };
}

// ─── MOCK FALLBACK ───────────────────────────────────────────────────

async function getForYouFeedMock(
  req: GetFeedRequest,
): Promise<FeedResult> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const limit = req.limit ?? DEFAULT_LIMIT;
  const cursorIndex = req.cursor ? parseInt(req.cursor, 10) : 0;

  const scored: FeedItemContract[] = [...mockSongs].map((s) => {
    let score = Math.random() * 0.3;
    if (s.genre) score += 0.4;
    if (s.moods?.length) score += 0.3;
    return { song: s, score, reason: "Gợi ý cho bạn" };
  });
  scored.sort((a, b) => b.score - a.score);

  const page = scored.slice(cursorIndex, cursorIndex + limit);
  const nextIndex = cursorIndex + limit;

  return {
    items: page,
    nextCursor: nextIndex < scored.length ? String(nextIndex) : null,
    hasMore: nextIndex < scored.length,
  };
}

async function getFollowingFeedMock(
  req: GetFeedRequest,
  followingUsernames: string[] = [],
): Promise<FeedResult> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const limit = req.limit ?? DEFAULT_LIMIT;
  const cursorIndex = req.cursor ? parseInt(req.cursor, 10) : 0;

  const songs = followingUsernames.length
    ? mockSongs.filter((s) => followingUsernames.includes(s.username))
    : [];

  const items: FeedItemContract[] = songs.map((s) => ({
    song: s,
    score: 1,
    reason: "Từ nghệ sĩ bạn theo dõi",
  }));

  const page = items.slice(cursorIndex, cursorIndex + limit);
  const nextIndex = cursorIndex + limit;

  return {
    items: page,
    nextCursor: nextIndex < items.length ? String(nextIndex) : null,
    hasMore: nextIndex < items.length,
  };
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

export interface FeedResult {
  items: FeedItemContract[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function getForYouFeed(req: GetFeedRequest): Promise<FeedResult> {
  if (USE_MOCK_DATA) {
    return getForYouFeedMock(req);
  }
  return getForYouFeedReal(req);
}

export async function getFollowingFeed(
  req: GetFeedRequest,
  followingUsernames?: string[],
): Promise<FeedResult> {
  // "Following" feed stays mock — Audius has no "following" for anonymous users.
  // When the user follows Audius artists, we can filter trending by handle.
  return getFollowingFeedMock(req, followingUsernames);
}
