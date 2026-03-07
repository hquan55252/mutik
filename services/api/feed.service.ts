/**
 * Feed Service
 *
 * Endpoints:
 *   POST /feed/for-you     → GetFeedResponse  (paginated)
 *   POST /feed/following    → GetFeedResponse  (paginated)
 *
 * Both endpoints return ApiEnvelope<GetFeedResponse> with cursor pagination.
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type {
  GetFeedRequest, GetFeedResponse,
  ApiEnvelope, FeedItemContract,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { MOCK_DELAY_MS } from "../config";
import { wrapPaginated, unwrapPaginated } from "./envelope";
import type { PaginationMeta } from "@/types/contracts";

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function getForYouFeedRaw(req: GetFeedRequest): Promise<ApiEnvelope<GetFeedResponse>> {
  return apiClient!.rawPost("/feed/for-you", req);
}
async function getFollowingFeedRaw(req: GetFeedRequest): Promise<ApiEnvelope<GetFeedResponse>> {
  return apiClient!.rawPost("/feed/following", req);
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
const DEFAULT_LIMIT = 10;

async function getForYouFeedMock(
  req: GetFeedRequest,
): Promise<ApiEnvelope<GetFeedResponse>> {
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
  const hasMore = nextIndex < scored.length;

  const pagination: PaginationMeta = {
    cursor: hasMore ? String(nextIndex) : null,
    hasMore,
    total: scored.length,
    limit,
  };

  return wrapPaginated<GetFeedResponse>({ items: page }, pagination);
}

async function getFollowingFeedMock(
  req: GetFeedRequest,
  followingUsernames: string[] = [],
): Promise<ApiEnvelope<GetFeedResponse>> {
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
  const hasMore = nextIndex < items.length;

  const pagination: PaginationMeta = {
    cursor: hasMore ? String(nextIndex) : null,
    hasMore,
    total: items.length,
    limit,
  };

  return wrapPaginated<GetFeedResponse>({ items: page }, pagination);
}

// ─── PUBLIC API ──────────────────────────────────────────────────────
export interface FeedResult {
  items: FeedItemContract[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function getForYouFeed(req: GetFeedRequest): Promise<FeedResult> {
  const { data, pagination } = unwrapPaginated(await getForYouFeedMock(req));
  return {
    items: data.items,
    nextCursor: pagination.cursor,
    hasMore: pagination.hasMore,
  };
}

export async function getFollowingFeed(
  req: GetFeedRequest,
  followingUsernames?: string[],
): Promise<FeedResult> {
  const { data, pagination } = unwrapPaginated(
    await getFollowingFeedMock(req, followingUsernames),
  );
  return {
    items: data.items,
    nextCursor: pagination.cursor,
    hasMore: pagination.hasMore,
  };
}
