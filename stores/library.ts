"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LibraryStore {
  likedIds: string[];
  savedIds: string[];
  recentIds: string[]; // ordered newest-first, max 20

  isLiked: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toggleLike: (id: string) => void;
  toggleSave: (id: string) => void;
  addRecent: (id: string) => void;
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      likedIds: [],
      savedIds: [],
      recentIds: [],

      isLiked: (id) => get().likedIds.includes(id),
      isSaved: (id) => get().savedIds.includes(id),

      toggleLike: (id) =>
        set((state) => ({
          likedIds: state.likedIds.includes(id)
            ? state.likedIds.filter((i) => i !== id)
            : [...state.likedIds, id],
        })),

      toggleSave: (id) =>
        set((state) => ({
          savedIds: state.savedIds.includes(id)
            ? state.savedIds.filter((i) => i !== id)
            : [...state.savedIds, id],
        })),

      addRecent: (id) =>
        set((state) => ({
          recentIds: [id, ...state.recentIds.filter((r) => r !== id)].slice(0, 20),
        })),
    }),
    {
      name: "mutik-library",
    },
  ),
);
