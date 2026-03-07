"use client";

import { create } from "zustand";

interface SocialStore {
  following: Set<string>;
  isFollowing: (username: string) => boolean;
  toggleFollow: (username: string) => void;
}

const INITIAL_FOLLOWING = new Set(["@jvke_official", "@edsheeran"]);

export const useSocialStore = create<SocialStore>((set, get) => ({
  following: INITIAL_FOLLOWING,

  isFollowing: (username) => get().following.has(username),

  toggleFollow: (username) =>
    set((state) => {
      const next = new Set(state.following);
      if (next.has(username)) next.delete(username);
      else next.add(username);
      return { following: next };
    }),
}));
