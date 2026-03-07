/**
 * Profile Service
 *
 * Endpoints:
 *   GET  /users/:id          → GetProfileResponse
 *   PUT  /users/:id          → UpdateProfileResponse
 *   GET  /users/:id/library  → GetLibraryResponse
 *   POST /artists/:id/follow → FollowArtistResponse
 *   DELETE /artists/:id/follow → FollowArtistResponse
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import type {
  GetProfileResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
  FollowArtistResponse,
  ApiEnvelope,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { mockArtists } from "@/data/mockArtists";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, unwrap } from "./envelope";

// Re-export legacy shapes for backward compat
export type UserProfile = GetProfileResponse;
export interface ProfileLibrary {
  likedSongs: Song[];
  savedSongs: Song[];
  recentSongs: Song[];
  followedArtists: Artist[];
}

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function getUserProfileRaw(userId: string): Promise<ApiEnvelope<GetProfileResponse>> {
  return apiClient!.rawGet(`/users/${userId}`);
}
async function updateProfileRaw(userId: string, data: UpdateProfileRequest): Promise<ApiEnvelope<UpdateProfileResponse>> {
  return apiClient!.rawPut(`/users/${userId}`, data);
}
async function getLibraryRaw(userId: string): Promise<ApiEnvelope<ProfileLibrary>> {
  return apiClient!.rawGet(`/users/${userId}/library`);
}
async function followArtistRaw(artistId: string): Promise<ApiEnvelope<FollowArtistResponse>> {
  return apiClient!.rawPost(`/artists/${artistId}/follow`, {});
}
async function unfollowArtistRaw(artistId: string): Promise<ApiEnvelope<FollowArtistResponse>> {
  return apiClient!.rawDelete(`/artists/${artistId}/follow`);
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
export const MOCK_USER_PROFILE: GetProfileResponse = {
  id: "user-1",
  displayName: "Melody Fan",
  username: "@melodyfan",
  avatar: "MF",
  bio: "Âm nhạc là ngôn ngữ của tâm hồn",
  followers: 142,
  following: 28,
  totalLikes: 892000,
  preferences: {
    moods: ["Chill", "Focus"],
    genres: ["Pop", "R&B"],
    onboardingCompleted: true,
  },
};

async function getUserProfileMock(): Promise<ApiEnvelope<GetProfileResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return wrapOk<GetProfileResponse>(MOCK_USER_PROFILE);
}

async function getLibraryMock(
  likedIds: string[],
  savedIds: string[],
  recentIds: string[],
): Promise<ApiEnvelope<ProfileLibrary>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const byId = (ids: string[]) =>
    ids.map((id) => mockSongs.find((s) => s.id === id)).filter(Boolean) as Song[];

  return wrapOk<ProfileLibrary>({
    likedSongs: likedIds.length ? byId(likedIds) : mockSongs.slice(0, 4),
    savedSongs: savedIds.length ? byId(savedIds) : mockSongs.slice(2, 6),
    recentSongs: recentIds.length ? byId(recentIds) : mockSongs.slice(0, 6),
    followedArtists: mockArtists.slice(0, 4),
  });
}

async function followArtistMock(artistId: string): Promise<ApiEnvelope<FollowArtistResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const artist = mockArtists.find((a) => a.id === artistId);
  return wrapOk<FollowArtistResponse>({
    following: true,
    followerCount: (artist?.followers ?? 0) + 1,
  });
}

async function unfollowArtistMock(artistId: string): Promise<ApiEnvelope<FollowArtistResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const artist = mockArtists.find((a) => a.id === artistId);
  return wrapOk<FollowArtistResponse>({
    following: false,
    followerCount: Math.max(0, (artist?.followers ?? 1) - 1),
  });
}

// ─── PUBLIC API ──────────────────────────────────────────────────────
export async function getUserProfile(): Promise<GetProfileResponse> {
  return unwrap(await getUserProfileMock());
}

export async function getLibrary(
  likedIds: string[],
  savedIds: string[],
  recentIds: string[],
): Promise<ProfileLibrary> {
  return unwrap(await getLibraryMock(likedIds, savedIds, recentIds));
}

export async function updateProfile(
  _userId: string,
  data: UpdateProfileRequest,
): Promise<UpdateProfileResponse> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  return unwrap(
    wrapOk<UpdateProfileResponse>({
      profile: { ...MOCK_USER_PROFILE, ...data },
    }),
  );
}

export async function followArtist(artistId: string): Promise<FollowArtistResponse> {
  return unwrap(await followArtistMock(artistId));
}

export async function unfollowArtist(artistId: string): Promise<FollowArtistResponse> {
  return unwrap(await unfollowArtistMock(artistId));
}
