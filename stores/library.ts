"use client";

import { create } from "zustand";

// Pre-seed some liked/saved songs so the profile isn't empty on first load
const INITIAL_LIKED = new Set(["1", "2", "9", "11"]);
const INITIAL_SAVED = new Set(["3", "6", "11", "14"]);

interface LibraryStore {
  likedIds: Set<string>;
  savedIds: Set<string>;
  recentIds: string[]; // ordered newest-first, max 20

  isLiked: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  addRecent: (id: string) => void;
}

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  likedIds: INITIAL_LIKED,
  savedIds: INITIAL_SAVED,
  recentIds: ["1", "2", "3"],

  isLiked: (id) => get().likedIds.has(id),
  isSaved: (id) => get().savedIds.has(id),

  toggleLike: (id) =>
    set((state) => {
      const next = new Set(state.likedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { likedIds: next };
    }),

  toggleSave: (id) =>
    set((state) => {
      const next = new Set(state.savedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { savedIds: next };
    }),

  addRecent: (id) =>
    set((state) => {
      const filtered = state.recentIds.filter((r) => r !== id);
      return { recentIds: [id, ...filtered].slice(0, 20) };
    }),
}));
