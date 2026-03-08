/**
 * Action Orchestration Layer
 *
 * Centralises cross-cutting actions that touch multiple stores.
 * Components call these instead of reaching into stores directly.
 *
 * Architecture: frontend-only, local-first.
 * All mutations are synchronous store toggles persisted via zustand/persist.
 * No backend API calls are made — state lives entirely on the client.
 */

import { useLibraryStore } from "@/stores/library";
import { useSocialStore } from "@/stores/social";
import { useToastStore } from "@/stores/toast";

// ─── LIKE / UNLIKE ───────────────────────────────────────────────────

export function toggleLikeSong(songId: string) {
  const { isLiked, toggleLike } = useLibraryStore.getState();
  const { show } = useToastStore.getState();
  const wasLiked = isLiked(songId);

  toggleLike(songId);
  show(
    wasLiked ? "Đã bỏ thích" : "Đã thích bài hát",
    "success",
    wasLiked ? "heart_broken" : "favorite",
  );
}

// ─── SAVE / UNSAVE ───────────────────────────────────────────────────

export function toggleSaveSong(songId: string) {
  const { isSaved, toggleSave } = useLibraryStore.getState();
  const { show } = useToastStore.getState();
  const wasSaved = isSaved(songId);

  toggleSave(songId);
  show(
    wasSaved ? "Đã xóa khỏi thư viện" : "Đã lưu vào thư viện",
    "success",
    wasSaved ? "bookmark_remove" : "bookmark_added",
  );
}

// ─── FOLLOW / UNFOLLOW ───────────────────────────────────────────────

export function toggleFollowArtist(username: string, _artistId?: string) {
  const { isFollowing, toggleFollow } = useSocialStore.getState();
  const { show } = useToastStore.getState();
  const wasFollowing = isFollowing(username);

  toggleFollow(username);
  show(
    wasFollowing ? "Đã hủy theo dõi" : "Đã theo dõi",
    "success",
    wasFollowing ? "person_remove" : "person_add",
  );
}
