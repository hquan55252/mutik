/**
 * Song Service
 *
 * Endpoints:
 *   GET    /songs/:id           → GetSongResponse
 *   POST   /songs/:id/like      → ToggleLikeResponse
 *   DELETE /songs/:id/like      → ToggleLikeResponse
 *   POST   /songs/:id/save      → ToggleSaveResponse
 *   DELETE /songs/:id/save      → ToggleSaveResponse
 *   POST   /songs/:id/share     → ShareSongResponse
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type { Song } from "@/types/song";
import type {
  GetSongResponse,
  ToggleLikeResponse,
  ToggleSaveResponse,
  ShareSongRequest,
  ShareSongResponse,
  ApiEnvelope,
} from "@/types/contracts";
import { mockSongs } from "@/data/mockSongs";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, wrapError, unwrap } from "./envelope";

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function getFullSongRaw(songId: string): Promise<ApiEnvelope<GetSongResponse>> {
  return apiClient!.rawGet(`/songs/${songId}`);
}
async function likeSongRaw(songId: string): Promise<ApiEnvelope<ToggleLikeResponse>> {
  return apiClient!.rawPost(`/songs/${songId}/like`, {});
}
async function unlikeSongRaw(songId: string): Promise<ApiEnvelope<ToggleLikeResponse>> {
  return apiClient!.rawDelete(`/songs/${songId}/like`);
}
async function saveSongRaw(songId: string): Promise<ApiEnvelope<ToggleSaveResponse>> {
  return apiClient!.rawPost(`/songs/${songId}/save`, {});
}
async function unsaveSongRaw(songId: string): Promise<ApiEnvelope<ToggleSaveResponse>> {
  return apiClient!.rawDelete(`/songs/${songId}/save`);
}
async function shareSongRaw(req: ShareSongRequest): Promise<ApiEnvelope<ShareSongResponse>> {
  return apiClient!.rawPost(`/songs/${req.songId}/share`, { platform: req.platform });
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
async function getFullSongMock(songId: string): Promise<ApiEnvelope<GetSongResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));
  const song = mockSongs.find((s) => s.id === songId);
  if (!song) {
    return wrapError(null as unknown as GetSongResponse, {
      code: "NOT_FOUND",
      message: `Song ${songId} not found`,
      retryable: false,
    });
  }
  return wrapOk<GetSongResponse>({
    song,
    interaction: { liked: false, saved: false, playCount: 0 },
  });
}

async function likeSongMock(songId: string): Promise<ApiEnvelope<ToggleLikeResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const song = mockSongs.find((s) => s.id === songId);
  return wrapOk<ToggleLikeResponse>({
    liked: true,
    totalLikes: (song?.likes ?? 0) + 1,
  });
}

async function unlikeSongMock(songId: string): Promise<ApiEnvelope<ToggleLikeResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const song = mockSongs.find((s) => s.id === songId);
  return wrapOk<ToggleLikeResponse>({
    liked: false,
    totalLikes: Math.max(0, (song?.likes ?? 1) - 1),
  });
}

async function saveSongMock(songId: string): Promise<ApiEnvelope<ToggleSaveResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const song = mockSongs.find((s) => s.id === songId);
  return wrapOk<ToggleSaveResponse>({
    saved: true,
    totalSaves: (song?.saves ?? 0) + 1,
  });
}

async function unsaveSongMock(songId: string): Promise<ApiEnvelope<ToggleSaveResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  const song = mockSongs.find((s) => s.id === songId);
  return wrapOk<ToggleSaveResponse>({
    saved: false,
    totalSaves: Math.max(0, (song?.saves ?? 1) - 1),
  });
}

async function shareSongMock(req: ShareSongRequest): Promise<ApiEnvelope<ShareSongResponse>> {
  await new Promise((r) => setTimeout(r, 150));
  return wrapOk<ShareSongResponse>({
    shareUrl: `https://mutik.app/s/${req.songId}`,
    totalShares: Math.floor(Math.random() * 100),
  });
}

// ─── PUBLIC API ──────────────────────────────────────────────────────
export async function getFullSong(songId: string): Promise<Song | null> {
  try {
    const res = unwrap(await getFullSongMock(songId));
    return res.song;
  } catch {
    return null;
  }
}

export async function likeSong(songId: string): Promise<ToggleLikeResponse> {
  return unwrap(await likeSongMock(songId));
}

export async function unlikeSong(songId: string): Promise<ToggleLikeResponse> {
  return unwrap(await unlikeSongMock(songId));
}

export async function saveSong(songId: string): Promise<ToggleSaveResponse> {
  return unwrap(await saveSongMock(songId));
}

export async function unsaveSong(songId: string): Promise<ToggleSaveResponse> {
  return unwrap(await unsaveSongMock(songId));
}

export async function shareSong(req: ShareSongRequest): Promise<ShareSongResponse> {
  return unwrap(await shareSongMock(req));
}
