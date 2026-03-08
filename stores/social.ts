"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SocialStore {
  following: string[];
  isFollowing: (username: string) => boolean;
  toggleFollow: (username: string) => void;
}

export const useSocialStore = create<SocialStore>()(
  persist(
    (set, get) => ({
      following: [],

      isFollowing: (username) => get().following.includes(username),

      toggleFollow: (username) =>
        set((state) => ({
          following: state.following.includes(username)
            ? state.following.filter((u) => u !== username)
            : [...state.following, username],
        })),
    }),
    {
      name: "mutik-social",
    },
  ),
);
