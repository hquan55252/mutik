"use client";

import { create } from "zustand";

const MAX_RECENT = 8;

interface SearchStore {
  recentQueries: string[];
  addRecent: (q: string) => void;
  removeRecent: (q: string) => void;
  clearRecent: () => void;
}

export const useSearchStore = create<SearchStore>((set) => ({
  recentQueries: ["Chill vibes", "Ed Sheeran", "Lo-fi", "Đen Vâu"],

  addRecent: (q) =>
    set((s) => ({
      recentQueries: [q, ...s.recentQueries.filter((r) => r !== q)].slice(0, MAX_RECENT),
    })),

  removeRecent: (q) =>
    set((s) => ({ recentQueries: s.recentQueries.filter((r) => r !== q) })),

  clearRecent: () => set({ recentQueries: [] }),
}));
