/**
 * Action Orchestration Layer
 *
 * Centralises cross-cutting actions that touch multiple stores.
 * Components call these instead of reaching into stores directly.
 *
 * Mutation lifecycle:
 *   1. Dedup guard  — bail if the same entity+action is already in-flight
 *   2. Snapshot      — capture pre-mutation state for safe rollback
 *   3. Optimistic    — toggle store immediately (instant UI feedback)
 *   4. Toast         — show success toast
 *   5. API call      — fire backend request
 *   6. On failure    — compare current state to snapshot, rollback only if
 *                      the optimistic flip is still present
 *   7. Finally       — always clear the pending flag
 *
 * The dedup guard (step 1) makes rapid-fire clicks a no-op. The snapshot
 * comparison (step 6) makes rollback correct even if some other code path
 * touched the same state between steps 3 and 6.
 */

import { useLibraryStore } from "@/stores/library";
import { useSocialStore } from "@/stores/social";
import { useToastStore } from "@/stores/toast";
import { useMutationStore } from "@/stores/mutation";
import {
  likeSong as likeSongAPI,
  unlikeSong as unlikeSongAPI,
  saveSong as saveSongAPI,
  unsaveSong as unsaveSongAPI,
} from "./api/song.service";
import {
  followArtist as followArtistAPI,
  unfollowArtist as unfollowArtistAPI,
} from "./api/profile.service";

// ─── LIKE / UNLIKE ───────────────────────────────────────────────────

export async function toggleLikeSong(songId: string) {
  const key = `like:${songId}`;
  const { _start, _end } = useMutationStore.getState();
  if (!_start(key)) return;

  const { isLiked, toggleLike } = useLibraryStore.getState();
  const { show } = useToastStore.getState();
  const wasLiked = isLiked(songId);

  toggleLike(songId);
  show(
    wasLiked ? "Đã bỏ thích" : "Đã thích bài hát",
    "success",
    wasLiked ? "heart_broken" : "favorite",
  );

  try {
    if (wasLiked) await unlikeSongAPI(songId);
    else await likeSongAPI(songId);
  } catch {
    if (useLibraryStore.getState().isLiked(songId) !== wasLiked) {
      useLibraryStore.getState().toggleLike(songId);
    }
    show("Không thể thực hiện. Thử lại sau.", "error", "error");
  } finally {
    _end(key);
  }
}

// ─── SAVE / UNSAVE ───────────────────────────────────────────────────

export async function toggleSaveSong(songId: string) {
  const key = `save:${songId}`;
  const { _start, _end } = useMutationStore.getState();
  if (!_start(key)) return;

  const { isSaved, toggleSave } = useLibraryStore.getState();
  const { show } = useToastStore.getState();
  const wasSaved = isSaved(songId);

  toggleSave(songId);
  show(
    wasSaved ? "Đã xóa khỏi thư viện" : "Đã lưu vào thư viện",
    "success",
    wasSaved ? "bookmark_remove" : "bookmark_added",
  );

  try {
    if (wasSaved) await unsaveSongAPI(songId);
    else await saveSongAPI(songId);
  } catch {
    if (useLibraryStore.getState().isSaved(songId) !== wasSaved) {
      useLibraryStore.getState().toggleSave(songId);
    }
    show("Không thể thực hiện. Thử lại sau.", "error", "error");
  } finally {
    _end(key);
  }
}

// ─── FOLLOW / UNFOLLOW ───────────────────────────────────────────────

export async function toggleFollowArtist(username: string, artistId?: string) {
  const key = `follow:${username}`;
  const { _start, _end } = useMutationStore.getState();
  if (!_start(key)) return;

  const { isFollowing, toggleFollow } = useSocialStore.getState();
  const { show } = useToastStore.getState();
  const wasFollowing = isFollowing(username);

  toggleFollow(username);
  show(
    wasFollowing ? "Đã hủy theo dõi" : "Đã theo dõi",
    "success",
    wasFollowing ? "person_remove" : "person_add",
  );

  if (!artistId) {
    _end(key);
    return;
  }

  try {
    if (wasFollowing) await unfollowArtistAPI(artistId);
    else await followArtistAPI(artistId);
  } catch {
    if (useSocialStore.getState().isFollowing(username) !== wasFollowing) {
      useSocialStore.getState().toggleFollow(username);
    }
    show("Không thể thực hiện. Thử lại sau.", "error", "error");
  } finally {
    _end(key);
  }
}
