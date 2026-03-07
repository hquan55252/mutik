import type { Song } from "./song";

export type FeedType = "forYou" | "following";

export interface FeedItem {
  song: Song;
  score: number;       // recommendation score — higher = shown earlier
  reason?: string;     // e.g. "Based on Chill mood", "From artist you follow"
}

export interface FeedResponse {
  items: FeedItem[];
  nextCursor?: string;
  hasMore: boolean;
}
