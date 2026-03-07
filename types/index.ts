// ─── Domain Models (single source of truth) ─────────────────────────
export type { Song } from "./song";
export type { Artist } from "./artist";
export type { Comment } from "./comment";
export type { User, AuthState, LoginCredentials, RegisterCredentials, AuthResponse } from "./user";
export type { FeedItem, FeedType, FeedResponse } from "./feed-item";
export type { SearchResult, SearchQuery } from "./search";

// ─── Provider ────────────────────────────────────────────────────────
export type {
  MusicProvider,
  ProviderRef,
  ProviderCapabilities,
  ProviderConfig,
  PlaybackResolution,
} from "./provider";
export { getProviderLabel, buildExternalUrl } from "./provider";

// ─── Playback ────────────────────────────────────────────────────────
export type { PlaybackMode, PlaybackSource, PlaybackStatus } from "./playback";

// ─── API Contracts ───────────────────────────────────────────────────
export type {
  // Envelope
  ApiEnvelope, ApiError, PaginationMeta,
  // Auth
  LoginRequest, LoginResponse, RegisterRequest, RegisterResponse,
  GetMeResponse, RefreshTokenRequest, RefreshTokenResponse,
  // Feed
  FeedItemContract, GetFeedRequest, GetFeedResponse,
  // Song interactions
  ToggleLikeRequest, ToggleLikeResponse,
  ToggleSaveRequest, ToggleSaveResponse,
  GetSongResponse, ShareSongRequest, ShareSongResponse,
  // Search
  SearchRequest, SearchResponse,
  // Profile
  GetProfileResponse, UpdateProfileRequest, UpdateProfileResponse,
  // Library
  GetLibraryResponse,
  // Preferences
  SavePreferencesRequest, SavePreferencesResponse,
  // Social
  FollowArtistRequest, FollowArtistResponse,
  // Recommendation
  GetRecommendationsRequest, GetRecommendationsResponse,
  // Playback (client-side)
  PlaybackState, PlaybackTrack, QueueItem,
  // Legacy aliases
  FeedRequestContract, FeedResponseContract,
  UserLibraryContract, LibraryMutationResponse,
  SearchRequestContract, SearchResponseContract,
  UserProfileContract,
  RecommendationRequestContract, RecommendationResponseContract,
} from "./contracts";
