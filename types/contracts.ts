/**
 * API Data Contracts — LOCKED
 *
 * Every request and response type between frontend and backend is
 * defined here. When the backend is built, it MUST conform to these
 * shapes exactly. The mock services already return data in this shape.
 *
 * STATUS: Locked — do not change field names or types without
 * coordinating with the backend team.
 *
 * Convention:
 *   - Requests end with "Request"
 *   - Responses end with "Response"
 *   - All responses are wrapped in ApiEnvelope<T> over the wire
 *   - Services unwrap the envelope and return T directly to callers
 */

import type { Song } from "./song";
import type { Artist } from "./artist";

// ═════════════════════════════════════════════════════════════════════
// ENVELOPE — wraps every real API response
// ═════════════════════════════════════════════════════════════════════

export interface ApiEnvelope<T> {
  data: T;
  meta: {
    requestId: string;
    timestamp: string; // ISO 8601
  };
  pagination?: PaginationMeta;
  error?: ApiError;
}

export interface PaginationMeta {
  cursor: string | null;
  hasMore: boolean;
  total?: number;
  limit: number;
}

export interface ApiError {
  code: string;        // "NOT_FOUND" | "AUTH_EXPIRED" | "RATE_LIMITED" | "VALIDATION" | ...
  message: string;
  retryable: boolean;
  retryAfterMs?: number;
}

// ═════════════════════════════════════════════════════════════════════
// AUTH
// ═════════════════════════════════════════════════════════════════════

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    avatar?: string;
    spotifyConnected: boolean;
    onboardingCompleted: boolean;
    createdAt: string;
  };
  token: string;
  refreshToken: string;
  expiresAt: string; // ISO 8601
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface RegisterResponse {
  user: LoginResponse["user"];
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface GetMeResponse {
  user: LoginResponse["user"];
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
}

// ═════════════════════════════════════════════════════════════════════
// FEED
// ═════════════════════════════════════════════════════════════════════

export interface FeedItemContract {
  song: Song;
  score: number;
  reason?: string; // "Based on Chill mood", "From artist you follow"
}

export interface GetFeedRequest {
  feedType: "forYou" | "following";
  cursor?: string;
  limit?: number; // default 10
  // Server reads user preferences from the session — no need to send them
}

export interface GetFeedResponse {
  items: FeedItemContract[];
}
// Pagination is in the envelope's `pagination` field, not duplicated here.

// Legacy aliases (keep for backward compat during transition)
export type FeedRequestContract = GetFeedRequest;
export type FeedResponseContract = GetFeedResponse & { nextCursor: string | null; hasMore: boolean; totalEstimate?: number };

// ═════════════════════════════════════════════════════════════════════
// SONG INTERACTIONS
// ═════════════════════════════════════════════════════════════════════

export interface ToggleLikeRequest {
  songId: string;
}

export interface ToggleLikeResponse {
  liked: boolean;       // new state after toggle
  totalLikes: number;   // updated total count
}

export interface ToggleSaveRequest {
  songId: string;
}

export interface ToggleSaveResponse {
  saved: boolean;
  totalSaves: number;
}

export interface GetSongResponse {
  song: Song;
  interaction: {
    liked: boolean;
    saved: boolean;
    playCount: number;
  };
}

export interface ShareSongRequest {
  songId: string;
  platform: "copy" | "twitter" | "facebook" | "whatsapp";
}

export interface ShareSongResponse {
  shareUrl: string;
  totalShares: number;
}

// Legacy aliases
export interface LibraryMutationResponse {
  success: boolean;
  newCount: number;
}

// ═════════════════════════════════════════════════════════════════════
// SEARCH
// ═════════════════════════════════════════════════════════════════════

export interface SearchRequest {
  q: string;
  type?: ("song" | "artist" | "genre")[];
  genre?: string;
  mood?: string;
  limit?: number;
  offset?: number;
}

export interface SearchResponse {
  songs: Song[];
  artists: Artist[];
  genres: string[];
  totalSongs: number;
  totalArtists: number;
}

// Legacy aliases
export type SearchRequestContract = SearchRequest;
export type SearchResponseContract = SearchResponse;

// ═════════════════════════════════════════════════════════════════════
// USER PROFILE
// ═════════════════════════════════════════════════════════════════════

export interface GetProfileResponse {
  id: string;
  displayName: string;
  username: string;
  avatar: string;
  bio: string;
  followers: number;
  following: number;
  totalLikes: number;
  preferences: {
    moods: string[];
    genres: string[];
    onboardingCompleted: boolean;
  };
}

export interface UpdateProfileRequest {
  displayName?: string;
  bio?: string;
  avatar?: string;
}

export interface UpdateProfileResponse {
  profile: GetProfileResponse;
}

// Legacy alias
export type UserProfileContract = GetProfileResponse;

// ═════════════════════════════════════════════════════════════════════
// USER LIBRARY
// ═════════════════════════════════════════════════════════════════════

export interface GetLibraryResponse {
  likedSongIds: string[];
  savedSongIds: string[];
  recentSongIds: string[];
  followedArtistUsernames: string[];
  updatedAt: string; // ISO 8601
}

// Legacy alias
export type UserLibraryContract = Omit<GetLibraryResponse, "updatedAt" | "followedArtistUsernames"> & { followedArtistIds: string[] };

// ═════════════════════════════════════════════════════════════════════
// USER PREFERENCES
// ═════════════════════════════════════════════════════════════════════

export interface SavePreferencesRequest {
  moods: string[];
  genres: string[];
}

export interface SavePreferencesResponse {
  success: boolean;
  preferences: {
    moods: string[];
    genres: string[];
    onboardingCompleted: boolean;
  };
}

// ═════════════════════════════════════════════════════════════════════
// SOCIAL
// ═════════════════════════════════════════════════════════════════════

export interface FollowArtistRequest {
  artistId: string;
}

export interface FollowArtistResponse {
  following: boolean;     // new state after toggle
  followerCount: number;  // artist's new follower count
}

// ═════════════════════════════════════════════════════════════════════
// RECOMMENDATION
// ═════════════════════════════════════════════════════════════════════

export interface GetRecommendationsRequest {
  limit?: number;
  // Server reads moods, genres, following, recents from the session
  sessionContext?: {
    timeOfDay: "morning" | "afternoon" | "evening" | "night";
    dayOfWeek: number; // 0-6
    listeningDurationMs: number;
  };
}

export interface GetRecommendationsResponse {
  songs: Song[];
  metadata: {
    algorithm: string;
    generatedAt: string; // ISO 8601
  };
}

// Legacy aliases
export type RecommendationRequestContract = GetRecommendationsRequest & {
  userMoods: string[];
  userGenres: string[];
  followedUsernames: string[];
  recentSongIds: string[];
};
export type RecommendationResponseContract = GetRecommendationsResponse;

// ═════════════════════════════════════════════════════════════════════
// PLAYBACK (client-side only — not an API contract, but used by
// the playback controller for type safety)
// ═════════════════════════════════════════════════════════════════════

export interface PlaybackState {
  songId: string;
  source: "preview" | "full";
  isPlaying: boolean;
  currentTimeMs: number;
  durationMs: number;
  snippetStartMs: number;
  snippetEndMs: number;
}

export interface PlaybackTrack {
  previewUrl: string | null;
  fullUrl: string | null;
  hasPreview: boolean;
  hasFullTrack: boolean;
  spotifyDeepLink: string | null;
  waveform: number[];
}

export interface QueueItem {
  songId: string;
  source: "forYou" | "following" | "search" | "library";
}
